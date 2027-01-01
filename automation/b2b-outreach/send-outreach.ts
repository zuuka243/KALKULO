/**
 * Prospection B2B de MonKalkulo. Outil local, jamais inclus dans le site (voir README.md).
 * Simulation par défaut : seul OUTREACH_DRY_RUN="false" envoie de vrais emails.
 */
import { createHash, randomInt } from 'node:crypto';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import nodemailer, { type Transporter } from 'nodemailer';
import { COMPANY_INFO } from '../../lib/company.ts';
import { MAX_DAILY_EMAILS, PAUSE_SECONDS, afterSend, formatCsv, isValidEmail, parseCsv, parseSuppression, planEmails, type Row, type Step } from './sequence.ts';
import { buildEmail } from './templates.ts';

const ROOT = import.meta.dirname;
const ENV = join(ROOT, '.env');
const PROSPECTS = join(ROOT, 'data', 'prospects.csv');
const EXAMPLE = join(ROOT, 'data', 'prospects.example.csv');
const SUPPRESSION = join(ROOT, 'data', 'suppression-list.txt');
const LOGS = join(ROOT, 'logs');
const LOCK = join(LOGS, 'envoi.lock');

if (existsSync(ENV)) process.loadEnvFile(ENV);
const env = (name: string, fallback = '') => process.env[`OUTREACH_${name}`]?.trim() || fallback;
const DRY_RUN = env('DRY_RUN', 'true').toLowerCase() !== 'false';

/** Sans le fichier réel, la simulation utilise l'exemple. Un envoi réel l'exige. */
const FILE = DRY_RUN && !existsSync(PROSPECTS) ? EXAMPLE : PROSPECTS;
const blockedTlds = env('BLOCKED_TLDS', 'ch,li,ca,quebec').toLowerCase().split(',').map((t) => t.trim().replace(/^\./, '')).filter((t) => t && t !== 'none');

function calendarUrl(): string {
  const url = env('CALENDAR_URL');
  return URL.canParse(url) && url.startsWith('https://') && !url.includes('...') ? url : '';
}

function log(message: string) {
  const now = new Date().toISOString();
  console.log(message);
  if (DRY_RUN) return;
  appendFileSync(join(LOGS, `${now.slice(0, 10)}.log`), `${now} ${message}\n`, 'utf8');
}

const readTable = () => parseCsv(readFileSync(FILE, 'utf8'));
const plan = (rows: Row[]) =>
  planEmails(rows, {
    now: new Date(),
    suppression: parseSuppression(existsSync(SUPPRESSION) ? readFileSync(SUPPRESSION, 'utf8') : ''),
    blockedTlds,
    allowReserved: DRY_RUN,
  });

/** Écrit à côté puis remplace : une coupure ne laisse jamais un fichier à moitié écrit. */
async function save(text: string, tries = 1) {
  const temporary = `${PROSPECTS}.tmp`;
  for (let i = 1; ; i++) {
    try {
      writeFileSync(temporary, text, 'utf8');
      return renameSync(temporary, PROSPECTS);
    } catch (error) {
      if (i >= tries) throw error;
      await sleep(3000);
    }
  }
}

/** Une seule session à la fois, sinon un prospect pourrait recevoir deux fois le même message. */
function lock() {
  if (existsSync(LOCK)) {
    const pid = Number(readFileSync(LOCK, 'utf8'));
    let running = false;
    try {
      running = pid > 0 && process.kill(pid, 0);
    } catch (error) {
      running = (error as NodeJS.ErrnoException).code === 'EPERM';
    }
    if (running) throw new Error(`Un envoi est déjà en cours (processus ${pid}).`);
    rmSync(LOCK);
  }
  const file = openSync(LOCK, 'wx');
  writeFileSync(file, String(process.pid));
  closeSync(file);
}

function simulate() {
  const { rows } = readTable();
  const { planned, postponed, skipped, sentToday } = plan(rows);
  console.log(`SIMULATION : aucun email envoyé, aucun fichier modifié.\nFichier : ${FILE}\n`);
  for (const { row, step } of planned) {
    const { subject, text } = buildEmail(row, step, calendarUrl());
    console.log(`${'='.repeat(72)}\nÉtape ${step} · prospect ${row.id} · ${row.language} · ${row.campaign_type}\nÀ : ${row.email}\nObjet : ${subject}\n\n${text}\n`);
  }
  console.log('='.repeat(72));
  for (const { row, reason } of skipped) console.log(`Ignoré, prospect ${row.id} : ${reason}`);
  console.log(`${planned.length} email(s) à envoyer, ${skipped.length} ligne(s) ignorée(s), ${postponed} reporté(s), ${sentToday} déjà envoyé(s) aujourd'hui. Plafond : ${MAX_DAILY_EMAILS} par jour.`);
}

async function send() {
  const user = env('SMTP_USER');
  const pass = env('SMTP_PASS');
  const host = env('SMTP_HOST', 'smtp.hostinger.com');
  const port = Number(env('SMTP_PORT', '465'));
  if (!existsSync(PROSPECTS)) throw new Error('Fichier data/prospects.csv introuvable.');
  if (!isValidEmail(user)) throw new Error('OUTREACH_SMTP_USER doit être une adresse email complète.');
  if (!pass) throw new Error('OUTREACH_SMTP_PASS est vide : le renseigner dans automation/b2b-outreach/.env.');
  if (port !== 465 && port !== 587) throw new Error('OUTREACH_SMTP_PORT doit être 465 ou 587 : la connexion est toujours chiffrée.');

  mkdirSync(LOGS, { recursive: true });
  lock();
  const stop = new AbortController();
  const onSignal = () => {
    console.log("\nArrêt demandé : la session se termine proprement.");
    stop.abort();
  };
  process.on('SIGINT', onSignal).on('SIGTERM', onSignal);

  const mailer = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user, pass },
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  let attempts = 0;
  let sent = 0;
  try {
    await mailer.verify();
    for (const { row, reason } of plan(readTable().rows).skipped) log(`IGNORÉ prospect=${row.id} : ${reason}`);

    while (attempts < MAX_DAILY_EMAILS && !stop.signal.aborted) {
      if (!plan(readTable().rows).planned.length) break;
      if (attempts > 0) {
        const seconds = randomInt(PAUSE_SECONDS.min, PAUSE_SECONDS.max + 1);
        console.log(`Pause de ${seconds} s…`);
        await sleep(seconds * 1000, undefined, { signal: stop.signal }).catch(() => {});
        if (stop.signal.aborted) break;
      }
      // Relu juste avant chaque envoi : un statut « replied » ou un STOP ajouté pendant la pause est respecté.
      const table = readTable();
      const next = plan(table.rows).planned[0];
      if (!next) break;
      // Un fichier verrouillé (ouvert dans Excel) doit bloquer avant l'envoi, pas après.
      await save(formatCsv(table)).catch(() => {
        throw new Error('data/prospects.csv ne peut pas être modifié. Le fermer dans Excel, puis relancer.');
      });

      attempts++;
      if (await deliver(mailer, user, next.row, next.step)) {
        await record(next.row, next.step);
        sent++;
      }
    }
    log(`FIN : ${sent} email(s) envoyé(s).`);
  } finally {
    mailer.close();
    rmSync(LOCK, { force: true });
  }
}

/** Identifiant stable : les relances se rangent sous le premier message dans la boîte du destinataire. */
function messageId(row: Row, step: Step, user: string): string {
  const hash = createHash('sha256').update(`${row.id}|${row.email!.toLowerCase()}|${row.campaign_type}`).digest('hex').slice(0, 24);
  return `<${hash}.${step}@${user.split('@')[1]}>`;
}

async function deliver(mailer: Transporter, user: string, row: Row, step: Step): Promise<boolean> {
  const email = row.email!.toLowerCase();
  const first = messageId(row, 1, user);
  try {
    await mailer.sendMail({
      from: { name: COMPANY_INFO.director, address: user },
      to: { name: '', address: email },
      ...buildEmail(row, step, calendarUrl()),
      messageId: messageId(row, step, user),
      ...(step > 1 && { inReplyTo: first, references: [first] }),
      list: { unsubscribe: { url: `mailto:${user}?subject=STOP`, comment: 'STOP' } },
    });
    return true;
  } catch (error) {
    const { code = '', responseCode, response = '', message } = error as Error & { code?: string; responseCode?: number; response?: string };
    // Adresse inexistante : ne plus jamais l'essayer, sinon la réputation du domaine baisse.
    if (code === 'EENVELOPE' && responseCode === 550 && /\b5\.1\.[13]\b/.test(response)) {
      appendFileSync(SUPPRESSION, `\n${email} # adresse inexistante, ${new Date().toISOString().slice(0, 10)}\n`, 'utf8');
      log(`REFUSÉ prospect=${row.id} étape=${step} : adresse inexistante, ajoutée à la liste d'exclusion.`);
      return false;
    }
    log(`ERREUR prospect=${row.id} étape=${step} : ${code} ${message}`);
    throw new Error("Session arrêtée par prudence. Regarder les messages envoyés avant de relancer : ce dernier email a pu partir malgré l'erreur.");
  }
}

/** Relit le CSV avant d'écrire, pour garder une modification faite pendant l'envoi. */
async function record(sentRow: Row, step: Step) {
  const update = afterSend(step, new Date());
  log(`ENVOYÉ prospect=${sentRow.id} étape=${step} à=${sentRow.email}`);
  try {
    const table = readTable();
    const row = table.rows.find((r) => r.id === sentRow.id);
    if (!row) throw new Error('ligne supprimée pendant l\'envoi');
    const answered = row.status === 'replied' || row.status === 'unsubscribed';
    Object.assign(row, update, answered && { status: row.status });
    await save(formatCsv(table), 10);
  } catch (error) {
    log(`ERREUR : email parti, mais CSV non mis à jour (${(error as Error).message}).`);
    throw new Error(`Avant de relancer, corriger à la main le prospect ${sentRow.id} : last_step=${update.last_step}, last_sent_at=${update.last_sent_at}, status=${update.status}.`);
  }
}

try {
  if (DRY_RUN) simulate();
  else await send();
} catch (error) {
  console.error(`\nArrêt : ${(error as Error).message}`);
  process.exitCode = 1;
}
