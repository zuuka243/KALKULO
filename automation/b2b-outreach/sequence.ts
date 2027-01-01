/** Règles de la séquence : lecture du CSV, choix des envois, garde-fous. Aucun accès réseau ni disque ici. */

export const MAX_DAILY_EMAILS = 25;
/** Jours d'attente depuis le message précédent : J+4, puis J+9 (soit cinq jours après la relance). */
const WAIT_DAYS = { 2: 4, 3: 5 } as const;
export const PAUSE_SECONDS = { min: 45, max: 120 } as const;

export const COLUMNS = ['id', 'first_name', 'company', 'email', 'language', 'campaign_type', 'status', 'last_step', 'last_sent_at'] as const;
const STATUSES = ['pending', 'active', 'replied', 'unsubscribed', 'completed'];

export type Step = 1 | 2 | 3;
export type Row = Record<string, string>;
export interface Table {
  headers: string[];
  delimiter: ',' | ';';
  rows: Row[];
}
export interface Planned {
  row: Row;
  step: Step;
}
export interface Skipped {
  row: Row;
  reason: string;
}

// --- CSV ---

/** Accepte la virgule et le point-virgule (Excel en français), les guillemets et les fins de ligne Windows. */
export function parseCsv(source: string): Table {
  const text = source.replace(/^\uFEFF/, '');
  if (text.includes('\uFFFD')) throw new Error("Le CSV n'est pas en UTF-8 : dans Excel, choisir « CSV UTF-8 » à l'enregistrement.");
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = firstLine.includes(';') ? ';' : ',';

  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;
  const endRecord = () => {
    record.push(field);
    field = '';
    if (record.some((f) => f.trim())) records.push(record);
    record = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && field === '') quoted = true;
    else if (c === delimiter) { record.push(field); field = ''; }
    else if (c === '\n') endRecord();
    else if (c !== '\r') field += c;
  }
  if (quoted) throw new Error('CSV illisible : un guillemet ouvrant n\'est jamais refermé.');
  if (field || record.length) endRecord();

  const headers = (records.shift() ?? []).map((h) => h.trim());
  const missing = COLUMNS.filter((c) => !headers.includes(c));
  if (missing.length) throw new Error(`Colonnes absentes du CSV : ${missing.join(', ')}.`);
  const rows = records.map((values, n) => {
    if (values.length > headers.length) throw new Error(`Ligne ${n + 2} du CSV : trop de colonnes. Entourer de guillemets un texte contenant « ${delimiter} ».`);
    return Object.fromEntries(headers.map((h, i) => [h, (values[i] ?? '').trim()]));
  });
  const ids = rows.map((r) => r.id);
  if (ids.some((id) => !id) || new Set(ids).size !== ids.length) throw new Error('Chaque ligne du CSV doit avoir un « id » unique.');
  return { headers, delimiter, rows };
}

export function formatCsv({ headers, delimiter, rows }: Table): string {
  const cell = (v: string) => (/[",;\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
  return [headers, ...rows.map((r) => headers.map((h) => r[h] ?? ''))].map((line) => line.map(cell).join(delimiter)).join('\n') + '\n';
}

// --- Adresses ---

const EMAIL = /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const RESERVED = /(?:\.(?:example|test|invalid|localhost)|@(?:.+\.)?example\.(?:com|net|org))$/i;

export const isValidEmail = (email: string) => email.length <= 254 && email.indexOf('@') <= 64 && EMAIL.test(email);
export const isReservedEmail = (email: string) => RESERVED.test(email);

/** Une adresse ou un domaine (« @societe.com ») par ligne ; « # » ouvre un commentaire. */
export const parseSuppression = (text: string) =>
  new Set(text.replace(/^\uFEFF/, '').split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim().toLowerCase()).filter(Boolean));

const isSuppressed = (email: string, list: Set<string>) => list.has(email) || list.has(email.slice(email.indexOf('@')));

// --- Séquence ---

const DATE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z)?$/;
/** Jour UTC : un envoi lancé chaque matin ne glisse pas d'un jour pour quelques minutes. */
const utcDay = (d: Date) => Math.floor(d.getTime() / 86_400_000);
const sentDay = (row: Row) => (DATE.test(row.last_sent_at!) && !Number.isNaN(Date.parse(row.last_sent_at!)) ? utcDay(new Date(row.last_sent_at!)) : null);

/** Étape à envoyer maintenant, `null` s'il n'y a rien à faire, ou un texte si la ligne est incohérente. */
export function nextStep(row: Row, now: Date): Step | null | string {
  if (!STATUSES.includes(row.status!)) return `statut inconnu « ${row.status} »`;
  if (row.status === 'pending') return row.last_step === '' || row.last_step === '0' ? 1 : 'statut « pending » alors qu\'une étape est déjà envoyée';
  if (row.status !== 'active') return null;
  if (row.last_step !== '1' && row.last_step !== '2') return `étape « ${row.last_step} » impossible pour un prospect actif`;
  const day = sentDay(row);
  if (day === null) return 'date last_sent_at illisible (format attendu : 2027-01-31T09:00:00.000Z)';
  const step = row.last_step === '1' ? 2 : 3;
  return utcDay(now) - day >= WAIT_DAYS[step] ? step : null;
}

export interface PlanOptions {
  now: Date;
  suppression: Set<string>;
  /** Terminaisons refusées, sans point : « ch », « ca ». */
  blockedTlds: string[];
  /** Plafond quotidien, jamais au-dessus de MAX_DAILY_EMAILS. */
  max?: number;
  /** Accepte les adresses fictives de l'exemple (simulation seulement). */
  allowReserved?: boolean;
}

/** Envois du jour, relances d'abord. Les messages déjà partis aujourd'hui sont déduits du plafond. */
export function planEmails(rows: Row[], { now, suppression, blockedTlds, max = MAX_DAILY_EMAILS, allowReserved = false }: PlanOptions) {
  const skipped: Skipped[] = [];
  const due: Planned[] = [];
  const key = (r: Row) => r.email!.toLowerCase();

  rows.forEach((row, i) => {
    const step = nextStep(row, now);
    if (step === null) return;
    const email = key(row);
    const twins = rows.filter((r) => r !== row && key(r) === email);
    const reason =
      typeof step === 'string' ? step
      : !isValidEmail(email) ? 'adresse email invalide'
      : !allowReserved && isReservedEmail(email) ? 'adresse fictive'
      : isSuppressed(email, suppression) ? "dans la liste d'exclusion"
      : blockedTlds.includes(email.slice(email.lastIndexOf('.') + 1)) ? 'pays où un accord préalable est exigé (OUTREACH_BLOCKED_TLDS)'
      : row.language !== 'fr' && row.language !== 'en' ? `langue inconnue « ${row.language} »`
      : row.campaign_type !== 'sponsor' && row.campaign_type !== 'event' ? `campagne inconnue « ${row.campaign_type} »`
      : !row.company ? 'société absente'
      : twins.some((r) => r.status === 'replied' || r.status === 'unsubscribed') ? 'cette adresse a déjà répondu sur une autre ligne'
      : step === 1 && twins.some((r) => r.status !== 'pending' || rows.indexOf(r) < i) ? 'adresse en double'
      : null;
    if (reason) skipped.push({ row, reason });
    else due.push({ row, step: step as Step });
  });

  const sentToday = rows.filter((r) => sentDay(r) === utcDay(now)).length;
  const room = Math.max(0, Math.min(max, MAX_DAILY_EMAILS) - sentToday);
  due.sort((a, b) => b.step - a.step);
  return { planned: due.slice(0, room), postponed: Math.max(0, due.length - room), skipped, sentToday };
}

/** État du prospect après un envoi réussi. */
export const afterSend = (step: Step, now: Date): Row => ({
  last_step: String(step),
  last_sent_at: now.toISOString(),
  status: step === 3 ? 'completed' : 'active',
});
