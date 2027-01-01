import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getToolAffiliate, type Affiliate } from '../lib/affiliates.ts';
import { b2bFields, b2bMessage, B2B_REQUESTS, isB2bRequest } from '../lib/b2b.ts';
import { EVENT_CATEGORIES, EVENT_REGIONS, PRICE_TYPES, filterEvents, formatEventDate } from '../lib/event-types.ts';
import { ALL_EVENTS, eventLd, getIndexableEvents, getUpcomingEvents } from '../lib/events.ts';
import { newsletterConfig } from '../lib/newsletter.ts';
import { DECISION_TOOLS, TOOLS } from '../lib/tools.ts';

test('Newsletter : rien sans adresse https, champs adaptés au prestataire', () => {
  for (const bad of ['', '  ', 'brevo', 'http://x.sibforms.com/serve/1', 'javascript:alert(1)']) assert.equal(newsletterConfig(bad), null);
  const brevo = newsletterConfig(' https://ab12.sibforms.com/serve/xyz ')!;
  assert.deepEqual([brevo.provider, brevo.email, brevo.hidden.email_address_check], ['Brevo', 'EMAIL', '']);
  assert.equal(newsletterConfig('https://assets.mailerlite.com/jsonp/1/forms/2/subscribe')!.email, 'fields[email]');
  assert.equal(newsletterConfig('https://fauxsibforms.com/x')!.provider, 'fauxsibforms.com');
});

test('Partenaires des simulateurs : pays choisi, puis offre valable partout', () => {
  const offer = (title: string, o: Partial<Affiliate>): Affiliate => ({ enabled: true, url: 'https://exemple.test', regions: ['ALL'], tools: ['capacite-emprunt'], title, text: '', cta: '', ...o });
  const list = [offer('partout', {}), offer('suisse', { regions: ['CH'] }), offer('coupé', { regions: ['QC'], enabled: false }), offer('sans lien', { regions: ['QC'], url: '' })];
  const pick = (r: 'FR' | 'CH' | 'QC', tool: (typeof DECISION_TOOLS)[number] = 'capacite-emprunt') => getToolAffiliate(tool, [r], list)?.title;
  assert.equal(pick('CH'), 'suisse');
  assert.equal(pick('FR'), 'partout');
  assert.equal(pick('QC'), 'partout');
  assert.equal(pick('CH', 'tjm-freelance'), undefined);
  assert.equal(getToolAffiliate('capacite-emprunt', ['FR'], list.slice(1)), null);
  for (const t of DECISION_TOOLS) {
    assert.ok(TOOLS.some((x) => x.slug === t && x.live), t);
    assert.equal(getToolAffiliate(t, ['FR', 'CH', 'QC']), null);
  }
});

test('Événements : format de events.json', () => {
  assert.equal(new Set(ALL_EVENTS.flatMap((e) => [e.id, e.slug])).size, ALL_EVENTS.length * 2);
  for (const e of ALL_EVENTS) {
    assert.match(e.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, e.id);
    for (const d of [e.startDate, e.endDate]) assert.match(d, /^\d{4}-\d\d-\d\dT\d\d:\d\d[+-]\d\d:\d\d$/, e.id);
    assert.ok(Date.parse(e.endDate) > Date.parse(e.startDate), e.id);
    assert.ok(e.region in EVENT_REGIONS && EVENT_CATEGORIES.includes(e.category) && PRICE_TYPES.includes(e.priceType), e.id);
    assert.ok(e.title && e.location && e.organizer && e.description.length <= 200, `${e.id} : ${e.description.length} caractères`);
    assert.equal(typeof e.featured, 'boolean', e.id);
    // Un événement réel a un lien d'inscription ; un exemple n'en a jamais.
    if (e.example) assert.equal(e.registrationUrl, '', e.id);
    else assert.match(e.registrationUrl, /^https:\/\//, e.id);
  }
});

test('Événements : filtres, dates, fin et exemples jamais indexés', () => {
  const all = { region: 'ALL', category: 'ALL', price: 'ALL' } as const;
  const base = { ...ALL_EVENTS[0]!, id: 'x', region: 'EN_LIGNE', category: 'Formation', priceType: 'Gratuit', registrationUrl: 'https://exemple.test', startDate: '2027-03-11T18:30+01:00', endDate: '2027-03-11T19:30+01:00', example: false } as const;
  const other = { ...base, id: 'y', region: 'AFRIQUE', priceType: 'Payant', location: 'Kinshasa' } as const;
  const ids = (f: object) => filterEvents([base, other], { ...all, ...f }).map((e) => e.id).join();
  assert.equal(ids({}), 'x,y');
  assert.equal(ids({ region: 'AFRIQUE' }), 'y');
  assert.equal(ids({ price: 'Gratuit' }), 'x');
  assert.equal(ids({ region: 'AFRIQUE', price: 'Gratuit' }), '');
  assert.equal(formatEventDate(base), '11 mars 2027, de 18 h 30 à 19 h 30');
  assert.equal(formatEventDate({ startDate: '2027-04-15T09:00+01:00', endDate: '2027-04-16T17:00+01:00' }), 'Du 15 avril 2027 au 16 avril 2027');
  assert.equal(getUpcomingEvents(new Date('2099-01-01')).length, 0);
  assert.ok(getIndexableEvents(new Date('2027-01-01')).every((e) => !e.example));
  assert.equal(eventLd(base, 'u').location['@type'], 'VirtualLocation');
  assert.equal('offers' in eventLd(other, 'u'), false);
});

test('B2B : email structuré, sans champ vide', () => {
  assert.ok(isB2bRequest('soumettre-evenement') && !isB2bRequest('contenu'));
  const { subject, body } = b2bMessage('soumettre-evenement', { societe: 'ACME', site: ' ', debut: '2027-04-15T09:00', message: 'Bonjour' });
  assert.match(subject, /événement/);
  assert.equal(body, "Demande : Publier ou sponsoriser un événement\nSociété ou organisation : ACME\nDébut (heure du lieu) : 2027-04-15 à 09:00\n\nDescription de l'événement :\nBonjour");
  for (const r of Object.keys(B2B_REQUESTS)) assert.ok(isB2bRequest(r) && new Set(b2bFields(r).map((f) => f.name)).size === b2bFields(r).length);
});
