import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLUMNS, MAX_DAILY_EMAILS, afterSend, formatCsv, isReservedEmail, isValidEmail, nextStep, parseCsv, parseSuppression, planEmails, type Row } from './sequence.ts';
import { buildEmail } from './templates.ts';

const NOW = new Date('2027-01-20T08:00:00Z');
const row = (o: Row = {}): Row => ({ id: '1', first_name: 'Ana', company: 'Acme', email: 'ana@acme.fr', language: 'fr', campaign_type: 'sponsor', status: 'pending', last_step: '0', last_sent_at: '', ...o });
const plan = (rows: Row[], o = {}) => planEmails(rows, { now: NOW, suppression: new Set(), blockedTlds: ['ch'], ...o });
const reasons = (rows: Row[], o = {}) => plan(rows, o).skipped.map((s) => s.reason);

test('CSV : guillemets, point-virgule, BOM, aller-retour, erreurs', () => {
  const head = COLUMNS.join(',');
  const source = `${head}\n1,Ana,"Acme, ""SA""",ana@acme.fr,fr,sponsor,pending,0,\n`;
  assert.equal(parseCsv(source).rows[0]!.company, 'Acme, "SA"');
  assert.equal(formatCsv(parseCsv(source)), source);
  const excel = parseCsv(`\uFEFF${COLUMNS.join(';')};note\r\n1;Ana;Acme, SA;ana@acme.fr;fr;sponsor;pending;0;;vu au salon\r\n\r\n`);
  assert.deepEqual([excel.rows.length, excel.rows[0]!.company, excel.rows[0]!.note], [1, 'Acme, SA', 'vu au salon']);
  assert.throws(() => parseCsv('id,email\n1,a@b.fr'), /Colonnes absentes/);
  assert.throws(() => parseCsv(`${head}\n1,Ana,Acme, SA,ana@acme.fr,fr,sponsor,pending,0,`), /trop de colonnes/);
  assert.throws(() => parseCsv(`${head}\n1,,A,a@a.fr,fr,event,pending,0,\n1,,B,b@b.fr,fr,event,pending,0,`), /unique/);
});

test('Adresses : syntaxe stricte, domaines fictifs', () => {
  for (const ok of ['ana@acme.fr', 'a.b+c@sous.acme.co.uk']) assert.ok(isValidEmail(ok), ok);
  for (const bad of ['', 'ana', 'ana@acme', 'a@@acme.fr', 'a b@acme.fr', '.a@acme.fr', 'a..b@acme.fr', 'a@-acme.fr', 'a@acme.fr\nBcc: x@y.fr', 'a@acme.fr,b@acme.fr', '<a@acme.fr>']) assert.ok(!isValidEmail(bad), bad);
  assert.ok(isReservedEmail('a@x.example') && isReservedEmail('a@example.com') && !isReservedEmail('a@acme.fr'));
});

test('Séquence : J0, J+4, J+9, puis terminé', () => {
  const at = (s: string) => new Date(s);
  let r = row();
  assert.equal(nextStep(r, NOW), 1);
  r = { ...r, ...afterSend(1, at('2027-01-01T09:30:00Z')) };
  assert.deepEqual([nextStep(r, at('2027-01-04T23:00:00Z')), nextStep(r, at('2027-01-05T08:00:00Z'))], [null, 2]);
  r = { ...r, ...afterSend(2, at('2027-01-05T08:00:00Z')) };
  assert.deepEqual([nextStep(r, at('2027-01-09T23:00:00Z')), nextStep(r, at('2027-01-10T08:00:00Z'))], [null, 3]);
  r = { ...r, ...afterSend(3, at('2027-01-10T08:00:00Z')) };
  assert.deepEqual([r.status, nextStep(r, at('2028-01-01T00:00:00Z'))], ['completed', null]);
  for (const status of ['replied', 'unsubscribed', 'completed']) assert.equal(nextStep(row({ status, last_step: '1', last_sent_at: '2026-01-01' }), NOW), null);
  for (const bad of [{ status: 'actif' }, { last_step: '2' }, { status: 'active' }, { status: 'active', last_step: '1', last_sent_at: '01/01/2027' }] as Row[]) assert.equal(typeof nextStep(row(bad), NOW), 'string');
});

test('Garde-fous : exclusion, pays, doublons, lignes invalides', () => {
  const list = parseSuppression('# liste\nANA@acme.fr # STOP\n\n@stop.fr\n');
  assert.deepEqual(reasons([row({ email: 'Ana@Acme.fr' }), row({ id: '2', email: 'x@stop.fr' })], { suppression: list }), ["dans la liste d'exclusion", "dans la liste d'exclusion"]);
  assert.equal(plan([row({ status: 'active', last_step: '1', last_sent_at: '2027-01-01' })], { suppression: list }).planned.length, 0);
  assert.match(reasons([row({ email: 'a@acme.ch' })])[0]!, /accord préalable/);
  assert.deepEqual(reasons([row(), row({ id: '2', email: 'ANA@acme.fr' })]), ['adresse en double']);
  assert.match(reasons([row(), row({ id: '2', status: 'unsubscribed' })])[0]!, /déjà répondu/);
  assert.deepEqual(reasons([row({ email: 'a@x.example' })]), ['adresse fictive']);
  for (const bad of [{ email: 'a@@b' }, { language: 'de' }, { campaign_type: 'x' }, { company: '' }] as Row[]) assert.equal(reasons([row(bad)]).length, 1);
});

test('Plafond quotidien : 25, même en relançant le script, relances en premier', () => {
  const many = Array.from({ length: 40 }, (_, i) => row({ id: `n${i}`, email: `n${i}@acme.fr` }));
  assert.equal(plan(many, { max: 500 }).planned.length, MAX_DAILY_EMAILS);
  const done = many.map((r, i) => (i < 20 ? { ...r, ...afterSend(1, NOW) } : r));
  const again = plan(done);
  assert.deepEqual([again.sentToday, again.planned.length, again.postponed], [20, 5, 15]);
  assert.equal(plan([...many, row({ id: 'r', email: 'r@acme.fr', status: 'active', last_step: '1', last_sent_at: '2027-01-10' })]).planned[0]!.step, 2);
});

test('Emails : signature, adresse et STOP partout, valeurs du CSV neutralisées', () => {
  for (const language of ['fr', 'en'])
    for (const campaign_type of ['sponsor', 'event'])
      for (const step of [1, 2, 3] as const) {
        const { subject, text } = buildEmail(row({ language, campaign_type }), step, 'https://cal.com/x');
        for (const part of ['Trésor LUGAMBA RUGENGE', 'ZUUKA INVESTMENT GROUP SASU', 'Kinshasa', 'STOP', '#prospection', 'Acme']) assert.ok(text.includes(part), `${language} ${step} ${part}`);
        assert.ok(!/undefined|null|\[|\{/.test(subject + text));
        if (step < 3) assert.ok(text.includes(campaign_type === 'sponsor' ? '150' : '75'));
      }
  const evil = buildEmail(row({ company: 'Acme\r\nBcc: x@y.fr', first_name: '' }), 1);
  assert.ok(!/[\r\n]/.test(evil.subject) && evil.text.startsWith('Bonjour,'));
});

test('Dépôt public : données réelles, journaux et mots de passe exclus de Git', () => {
  const ignore = readFileSync(join(import.meta.dirname, '../../.gitignore'), 'utf8');
  for (const rule of ['automation/b2b-outreach/data/*', 'automation/b2b-outreach/logs/', '.env', '.env.*']) assert.ok(ignore.split(/\r?\n/).includes(rule), rule);
});
