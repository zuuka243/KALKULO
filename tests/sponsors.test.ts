import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIME_ZONES, eventErrors, withOffset } from '../lib/ad-orders.ts';
import { canPayOnline, checkoutUrl } from '../lib/checkout.ts';
import { AD_LIMITS, AD_REGIONS, addDays, adErrors, adRegions, checkAdText, checkAdUrl, pickAd, toolSponsor, type SponsoredAd } from '../lib/sponsor-ads.ts';
import { ALL_ADS } from '../lib/sponsors.ts';
import { LIVE_TOOLS } from '../lib/tools.ts';

const ad = (o: Partial<SponsoredAd>): SponsoredAd => ({ id: 'a', advertiserName: 'ACME', headline: 'Une offre claire', ctaText: 'Voir', targetUrl: 'https://exemple.com/', targetToolSlug: 'tjm-freelance', region: 'ALL', status: 'active', expiresAt: '2027-02-10', ...o });

test('Annonces : format de active-ads.json', () => {
  assert.equal(new Set(ALL_ADS.map((a) => a.id)).size, ALL_ADS.length);
  for (const a of ALL_ADS) {
    assert.match(a.expiresAt, /^\d{4}-\d\d-\d\d$/, a.id);
    assert.ok(a.id && ['active', 'expired'].includes(a.status) && a.region in AD_REGIONS, a.id);
    assert.ok(a.headline.length <= AD_LIMITS.headline && a.ctaText.length <= AD_LIMITS.ctaText, a.id);
    assert.equal(checkAdUrl(a.targetUrl), null, a.id);
    assert.ok(a.targetToolSlug === 'all' || LIVE_TOOLS.some((t) => t.slug === a.targetToolSlug), a.id);
  }
});

test('Annonces : outil, pays, statut et expiration', () => {
  const list = [ad({ id: 'tous', targetToolSlug: 'all' }), ad({ id: 'outil' }), ad({ id: 'suisse', region: 'CH' }), ad({ id: 'fini', region: 'QC', expiresAt: '2027-01-31' }), ad({ id: 'coupé', region: 'FR', status: 'expired' })];
  const pick = (slug: string, regions: ('FR' | 'CH' | 'QC')[], today = '2027-02-01') => pickAd(list, slug, regions, today)?.id;
  assert.equal(pick('tjm-freelance', ['CH']), 'suisse');
  assert.equal(pick('tjm-freelance', ['FR']), 'outil');
  assert.equal(pick('tjm-freelance', ['QC']), 'outil');
  assert.equal(pick('tjm-freelance', ['QC'], '2027-01-31'), 'fini');
  assert.equal(pick('compteur-mots', []), 'tous');
  assert.equal(pick('compteur-mots', [], '2027-02-11'), undefined);
  assert.equal(pickAd(list.slice(1), 'compteur-mots', [], '2027-02-01'), null);
  assert.equal(toolSponsor(list, 'tjm-freelance', '2027-02-11'), null);
  assert.equal(addDays('2027-01-31', 30), '2027-03-02');
});

test('Annonces : adresses et textes refusés', () => {
  for (const bad of ['', 'exemple.com', 'http://exemple.com', 'javascript:alert(1)', 'https://1.2.3.4/', 'https://[::1]/', 'https://localhost/', 'https://a:b@exemple.com', 'https://exemple.com:8443/', 'https://bit.ly/x', 'https://go.t.co/x', 'https://xn--pple-43d.com/', 'https://exemple.zip/'])
    assert.ok(checkAdUrl(bad), bad);
  for (const good of ['https://exemple.com', 'https://www.exemple.co.uk/a?b=c#d', 'https://tt.co/']) assert.equal(checkAdUrl(good), null, good);
  for (const bad of ['<b>Offre</b>', 'Visitez www.exemple.com', 'Écrivez à a@b.com', 'Appelez le +243 999 178 605', 'Profitez-en !!', 'Gagnez 🎉', 'OFFRE EXCEPTIONNELLE ICI', 'Casino en ligne', 'Paris sportifs', 'Crédit sans justificatif', 'Investir en cryptomonnaies'])
    assert.ok(checkAdText(bad), bad);
  for (const good of ['Comparez votre prêt dès 3,10 % sur 20 ans !', 'Un compte pro à 9 € par mois', 'TVA et URSSAF', 'Hôtels à Paris dès 90 €', 'Essai gratuit jusqu’au 31/12/2027']) assert.equal(checkAdText(good), null, good);
});

test('Commande : pays proposés selon le calculateur, événement daté dans le futur', () => {
  const base = { advertiserName: 'ACME', headline: 'Une offre claire', ctaText: 'Voir', targetUrl: 'https://exemple.com/' };
  assert.deepEqual(adErrors({ ...base, targetToolSlug: 'pret-immobilier', region: 'CH' }), {});
  assert.deepEqual(Object.keys(adErrors({ ...base, targetToolSlug: 'compteur-mots', region: 'CH' })), ['region']);
  assert.deepEqual(Object.keys(adErrors({ ...base, targetToolSlug: 'all', region: 'ALL' })), ['targetToolSlug']);
  assert.deepEqual(Object.keys(adErrors({ ...base, headline: 'x'.repeat(91), targetToolSlug: 'cout-trajet', region: 'ALL' })), ['headline']);
  for (const t of LIVE_TOOLS) assert.ok(adRegions(t.slug).includes('ALL'));

  const event = { title: 'Salon', description: 'Une journée.', start: '2027-04-15T09:00', end: '2027-04-15T17:00', timeZone: 'Africa/Kinshasa', location: 'Kinshasa', region: 'AFRIQUE', category: 'Formation', priceType: 'Gratuit', organizer: 'ACME', registrationUrl: 'https://exemple.com/' };
  const keys = (o: object) => Object.keys(eventErrors({ ...event, ...o }, Date.parse('2027-01-01')));
  assert.deepEqual(keys({}), []);
  assert.deepEqual(keys({ end: '2027-04-15T08:00' }), ['end']);
  assert.deepEqual(keys({ start: '2026-12-01T09:00' }), ['start']);
  assert.deepEqual(keys({ start: '', timeZone: 'Mars' }), ['timeZone', 'start']);
  assert.equal(withOffset('2027-07-01T09:00', 'Europe/Paris'), '2027-07-01T09:00+02:00');
  assert.equal(withOffset('2027-01-15T09:00', 'America/Toronto'), '2027-01-15T09:00-05:00');
  for (const zone of Object.keys(TIME_ZONES)) assert.match(withOffset('2027-03-28T02:30', zone), /^2027-03-28T02:30[+-]\d\d:\d\d$/, zone);
});

test('Paiement en ligne : lien et service exigés, référence transmise', () => {
  const links = { event: null, tool: 'https://buy.stripe.com/abc', full: 'https://pay.exemple.com/x?lang=fr' };
  assert.equal(canPayOnline('tool', links, null), false);
  assert.equal(canPayOnline('event', links, 'https://w.exemple.com'), false);
  assert.equal(canPayOnline('tool', links, 'https://w.exemple.com'), true);
  assert.equal(checkoutUrl('tool', 'ref1', links), 'https://buy.stripe.com/abc?client_reference_id=ref1');
  assert.equal(checkoutUrl('full', 'ref1', links), 'https://pay.exemple.com/x?lang=fr&reference=ref1');
});
