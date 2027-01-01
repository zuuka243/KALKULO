import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import worker, { ADS_PATH, EVENTS_PATH, type Env } from './webhook-handler.ts';
import { addDays, isoDay, type SponsoredAd } from '../../lib/sponsor-ads.ts';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

/** Faux GitHub, faux site d'annonceur et fausse adresse d'alerte : aucun appel réseau réel. */
function setup(o: { ads?: SponsoredAd[]; conflicts?: number; githubDown?: boolean; site?: number; finalUrl?: string } = {}) {
  const files: Record<string, string> = { [ADS_PATH]: JSON.stringify(o.ads ?? []), [EVENTS_PATH]: '[\n  {\n    "id": "evt-001", "slug": "un", "title": "Été"\n  }\n]\n' };
  const store = new Map<string, string>();
  const alerts: { event: string }[] = [];
  let conflicts = o.conflicts ?? 0;
  let commits = 0;
  globalThis.fetch = (async (input: string, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.hostname === 'alerte.exemple.com') return alerts.push(JSON.parse(String(init!.body))), new Response('ok');
    if (url.hostname !== 'api.github.com') {
      const response = new Response('', { status: o.site ?? 200 });
      Object.defineProperty(response, 'url', { value: o.finalUrl ?? url.href });
      return response;
    }
    if (o.githubDown) return new Response('', { status: 503 });
    const path = url.pathname.split('/contents/')[1]!;
    if (init?.method !== 'PUT') return Response.json({ content: Buffer.from(files[path]!).toString('base64'), sha: `sha${commits}` });
    if (conflicts-- > 0) return new Response('', { status: 409 });
    const body = JSON.parse(String(init.body)) as { content: string; sha: string };
    assert.equal(body.sha, `sha${commits}`);
    files[path] = Buffer.from(body.content, 'base64').toString('utf8');
    commits++;
    return Response.json({});
  }) as typeof fetch;
  const env: Env = {
    ORDERS: { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v) },
    SITE_ORIGIN: 'https://monkalkulo.com', GITHUB_REPO: 'x/y', GITHUB_TOKEN: 'jeton', STRIPE_WEBHOOK_SECRET: 'cle-de-test', RELAY_SECRET: 'relais', ALERT_URL: 'https://alerte.exemple.com/',
  };
  const ads = () => JSON.parse(files[ADS_PATH]!) as SponsoredAd[];
  return { env, files, ads, alerts, commits: () => commits };
}

const AD = { advertiserName: 'Banque Été', headline: 'Ouvrez un compte pro en dix minutes', ctaText: 'Voir l’offre', targetUrl: 'https://www.exemple.com/pro', targetToolSlug: 'tjm-freelance', region: 'FR' };
const day = (n: number) => `${addDays(isoDay(), n)}T09:00`;
const EVENT = { title: 'Salon de l’épargne', description: 'Une journée de rencontres.', start: day(20), end: day(21), timeZone: 'Africa/Kinshasa', location: 'Kinshasa, RDC', region: 'AFRIQUE', category: 'Formation', priceType: 'Gratuit', organizer: 'ACME', registrationUrl: 'https://exemple.com/salon' };

const post = (env: Env, path: string, body: string, headers: Record<string, string> = {}) => worker.fetch(new Request(`https://w.exemple.com${path}`, { method: 'POST', body, headers }), env);
const order = (env: Env, body: unknown, origin = 'https://monkalkulo.com') => post(env, '/commande', JSON.stringify(body), { Origin: origin });
const sign = (secret: string, time: number, body: string) => createHmac('sha256', secret).update(`${time}.${body}`).digest('hex');
const now = () => Math.floor(Date.now() / 1000);

function stripe(env: Env, reference: string, o: { cents?: number; currency?: string; live?: boolean; status?: string; type?: string; time?: number; secret?: string } = {}) {
  const body = JSON.stringify({ type: o.type ?? 'checkout.session.completed', livemode: o.live ?? true, data: { object: { client_reference_id: reference, payment_status: o.status ?? 'paid', amount_total: o.cents ?? 15_000, currency: o.currency ?? 'usd' } } });
  const time = o.time ?? now();
  return post(env, '/webhook/stripe', body, { 'Stripe-Signature': `t=${time},v1=${'0'.repeat(64)},v1=${sign(o.secret ?? 'cle-de-test', time, body)},v0=x` });
}
const result = async (r: Response | Promise<Response>) => ((await (await r).json()) as { resultat: string }).resultat;
const reference = async (r: Response) => ((await r.json()) as { reference: string }).reference;

test('Commande puis paiement : une annonce de 30 jours, une seule fois', async () => {
  const s = setup({ conflicts: 2 });
  const response = await order(s.env, { pack: 'tool', ad: { ...AD, id: 'pirate', status: 'x' } });
  assert.equal(response.status, 201);
  const ref = await reference(response);
  assert.equal(await result(stripe(s.env, ref)), 'publiee');
  assert.deepEqual(s.ads(), [{ id: `ad-${ref}`, ...AD, status: 'active', expiresAt: addDays(isoDay(), 30) }]);
  assert.equal(await result(stripe(s.env, ref)), 'deja');
  assert.equal(s.commits(), 1);
  assert.deepEqual(s.alerts.map((a) => a.event), ['annonce-publiee']);
});

test('Événement : ajouté sans toucher aux autres fiches', async () => {
  const s = setup();
  const ref = await reference(await order(s.env, { pack: 'event', event: EVENT }));
  assert.equal(await result(stripe(s.env, ref, { cents: 7_500 })), 'publiee');
  assert.ok(s.files[EVENTS_PATH]!.startsWith('[\n  {\n    "id": "evt-001", "slug": "un", "title": "Été"\n  },\n  {'));
  const added = (JSON.parse(s.files[EVENTS_PATH]!) as Record<string, unknown>[])[1]!;
  assert.deepEqual([added.id, added.slug, added.featured, added.startDate], [`evt-${ref}`, `salon-de-l-epargne-${ref.slice(0, 6)}`, true, `${EVENT.start}+01:00`]);
});

test('Paiements refusés : signature, ancienneté, montant, devise, test, impayé, référence', async () => {
  const s = setup();
  const ref = await reference(await order(s.env, { pack: 'full', ad: AD }));
  assert.equal((await stripe(s.env, ref, { cents: 29_000, secret: 'autre' })).status, 400);
  assert.equal((await stripe(s.env, ref, { cents: 29_000, time: now() - 400 })).status, 400);
  assert.equal((await post(s.env, '/webhook/stripe', '{}')).status, 400);
  assert.equal(await result(stripe(s.env, ref, { cents: 15_000 })), 'montant insuffisant');
  assert.equal(await result(stripe(s.env, ref, { cents: 29_000, currency: 'cdf' })), 'montant insuffisant');
  assert.equal(await result(stripe(s.env, ref, { cents: 29_000, live: false })), 'paiement de test ignoré');
  assert.equal(await result(stripe(s.env, ref, { cents: 29_000, status: 'unpaid' })), 'ignoré');
  assert.equal(await result(stripe(s.env, ref, { type: 'charge.refunded' })), 'ignoré');
  assert.equal(await result(stripe(s.env, '../../x')), 'commande inconnue');
  assert.equal(s.commits(), 0);
});

test('Relais Make.com : signature et montant en unités', async () => {
  const s = setup();
  const ref = await reference(await order(s.env, { pack: 'tool', ad: AD }));
  const send = (amount: unknown, secret = 'relais') => {
    const body = JSON.stringify({ reference: ref, amount, currency: 'USD', status: 'paid' });
    return post(s.env, '/webhook/signe', body, { 'X-Timestamp': String(now()), 'X-Signature': sign(secret, now(), body) });
  };
  assert.equal((await send(150, 'faux')).status, 400);
  assert.equal(await result(send('abc')), 'montant insuffisant');
  assert.equal(await result(send('150.00')), 'publiee');
  s.env.RELAY_SECRET = undefined;
  assert.equal((await send(150, '')).status, 400);
});

test('Un seul sponsor par calculateur, et les annonces finies sont marquées', async () => {
  const old: SponsoredAd = { ...AD, region: 'FR', id: 'ad-ancien', status: 'active', expiresAt: addDays(isoDay(), -1) };
  const s = setup({ ads: [old] });
  const [a, b] = [await reference(await order(s.env, { pack: 'tool', ad: AD })), await reference(await order(s.env, { pack: 'tool', ad: { ...AD, region: 'CH' } }))];
  assert.equal(await result(stripe(s.env, a!)), 'publiee');
  assert.equal(s.ads()[0]!.status, 'expired');
  assert.equal(await result(stripe(s.env, b!)), 'occupe');
  assert.equal(s.alerts.at(-1)!.event, 'calculateur-deja-pris');
  assert.equal((await order(s.env, { pack: 'tool', ad: AD })).status, 409);
});

test('Commandes refusées avant paiement', async () => {
  const errors = async (o: Parameters<typeof setup>[0], body: unknown) => Object.keys(((await (await order(setup(o).env, body)).json()) as { errors: object }).errors);
  assert.deepEqual(await errors({}, { pack: 'tool', ad: { ...AD, targetUrl: 'https://bit.ly/x' } }), ['targetUrl']);
  assert.deepEqual(await errors({ site: 404 }, { pack: 'tool', ad: AD }), ['targetUrl']);
  assert.deepEqual(await errors({ finalUrl: 'http://192.168.1.1/' }, { pack: 'tool', ad: AD }), ['targetUrl']);
  assert.deepEqual(await errors({}, { pack: 'tool' }), ['advertiserName', 'headline', 'ctaText', 'targetUrl', 'targetToolSlug']);
  assert.deepEqual(await errors({}, { pack: 'constructor' }), ['pack']);
  assert.deepEqual(await errors({}, null), ['pack']);
  const { env } = setup({ site: 403 });
  assert.equal((await order(env, { pack: 'tool', ad: AD })).status, 201);
  assert.equal((await order(env, { pack: 'tool', ad: AD }, 'https://autre.com')).status, 403);
  assert.equal((await post(env, '/commande', '{', { Origin: 'https://monkalkulo.com' })).status, 400);
  assert.equal((await post(env, '/commande', 'x'.repeat(9_000), { Origin: 'https://monkalkulo.com' })).status, 413);
  assert.equal((await order({ ...env, LIMITER: { limit: async () => ({ success: false }) } }, { pack: 'tool', ad: AD })).status, 429);
  assert.equal((await worker.fetch(new Request('https://w.exemple.com/commande', { method: 'OPTIONS' }), env)).headers.get('Access-Control-Allow-Origin'), 'https://monkalkulo.com');
});

test('GitHub en panne : erreur 500, le prestataire renverra la notification', async () => {
  const s = setup();
  const ref = await reference(await order(s.env, { pack: 'tool', ad: AD }));
  const working = globalThis.fetch;
  globalThis.fetch = async () => new Response('', { status: 503 });
  assert.equal((await stripe(s.env, ref)).status, 500);
  globalThis.fetch = working;
  assert.equal(await result(stripe(s.env, ref)), 'publiee');
});
