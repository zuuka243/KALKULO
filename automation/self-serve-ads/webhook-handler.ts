/**
 * Annonces en libre-service : Cloudflare Worker, sans dépendance. Mode d'emploi : README.md.
 *
 *   POST /commande         La page Annonceurs envoie le contenu, le Worker le contrôle et rend une référence.
 *   POST /webhook/stripe   Stripe confirme le paiement de cette référence.
 *   POST /webhook/signe    Même rôle pour un autre prestataire, relayé par Make.com avec une signature.
 *
 * Après paiement, l'annonce est ajoutée au dépôt GitHub, ce qui lance la publication habituelle du site.
 */
import { PACK_PRICES, parseOrder, toEvent, toSponsoredAd, type AdOrder } from '../../lib/ad-orders.ts';
import { checkAdUrl, isoDay, toolSponsor, type SponsoredAd } from '../../lib/sponsor-ads.ts';

export interface Env {
  /** Espace KV : commandes en attente de paiement. */
  ORDERS: { get(key: string): Promise<string | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> };
  /** Limite de débit facultative, par adresse IP. */
  LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  SITE_ORIGIN: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH?: string;
  /** Secrets : `wrangler secret put NOM`, jamais dans un fichier. */
  GITHUB_TOKEN: string;
  STRIPE_WEBHOOK_SECRET?: string;
  RELAY_SECRET?: string;
  /** « true » accepte les paiements de test de Stripe. */
  ALLOW_TEST_PAYMENTS?: string;
  /** Adresse Make.com qui vous prévient d'une vente ou d'un problème. */
  ALERT_URL?: string;
}

export const ADS_PATH = 'content/sponsors/active-ads.json';
export const EVENTS_PATH = 'content/events/events.json';
const ORDER_TTL = 7 * 86_400;
const MAX_BODY = 8_192;
const TOLERANCE = 300;

const encoder = new TextEncoder();
const reply = (status: number, data: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

/* ------------------------------ Signatures ------------------------------ */

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Durée indépendante du premier caractère différent. */
function sameText(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

async function signed(secret: string, time: string, body: string, signatures: string[]): Promise<boolean> {
  if (!/^\d{9,11}$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > TOLERANCE) return false;
  const expected = await hmac(secret, `${time}.${body}`);
  return signatures.some((s) => sameText(expected, s.toLowerCase()));
}

/* -------------------------------- GitHub -------------------------------- */

async function github(env: Env, path: string, init?: { method: 'PUT'; body: string }) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'self-serve-ads' },
  });
}

async function readFile(env: Env, path: string): Promise<{ text: string; sha: string }> {
  const response = await github(env, `${path}?ref=${env.GITHUB_BRANCH ?? 'main'}`);
  if (!response.ok) throw new Error(`Lecture GitHub refusée : ${response.status}`);
  const { content, sha } = (await response.json()) as { content: string; sha: string };
  const bytes = Uint8Array.from(atob(content.replace(/\s/g, '')), (c) => c.charCodeAt(0));
  return { text: new TextDecoder().decode(bytes), sha };
}

const toBase64 = (text: string) => btoa(Array.from(encoder.encode(text), (b) => String.fromCharCode(b)).join(''));

type Outcome = 'publiee' | 'deja' | 'occupe';

/** `change` rend le nouveau texte, ou un motif d'arrêt. Deux commits simultanés : GitHub répond 409, on relit et on recommence. */
async function updateFile(env: Env, path: string, message: string, change: (text: string) => { text: string } | { stop: 'deja' | 'occupe' }): Promise<Outcome> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const file = await readFile(env, path);
    const next = change(file.text);
    if ('stop' in next) return next.stop;
    const response = await github(env, path, {
      method: 'PUT',
      body: JSON.stringify({ message, content: toBase64(next.text), sha: file.sha, branch: env.GITHUB_BRANCH ?? 'main' }),
    });
    if (response.ok) return 'publiee';
    if (response.status !== 409) throw new Error(`Écriture GitHub refusée : ${response.status}`);
  }
  throw new Error('Trop de modifications simultanées');
}

export function publish(env: Env, order: AdOrder, reference: string, today = isoDay()): Promise<Outcome> {
  if (order.pack === 'event') {
    return updateFile(env, EVENTS_PATH, `ads: événement sponsorisé ${reference}`, (text) => {
      const events = JSON.parse(text) as { id: string }[];
      if (events.some((e) => e.id === `evt-${reference}`)) return { stop: 'deja' };
      // Ajout à la fin : la mise en forme des autres fiches ne bouge pas.
      const entry = JSON.stringify(toEvent(order.event, reference), null, 2).replaceAll('\n', '\n  ');
      const head = text.trimEnd().replace(/\s*\]$/, '');
      return { text: `${head}${events.length > 0 ? ',' : ''}\n  ${entry}\n]\n` };
    });
  }
  return updateFile(env, ADS_PATH, `ads: annonce sponsorisée ${reference}`, (text) => {
    const ads = JSON.parse(text) as SponsoredAd[];
    if (ads.some((a) => a.id === `ad-${reference}`)) return { stop: 'deja' };
    if (toolSponsor(ads, order.ad.targetToolSlug, today)) return { stop: 'occupe' };
    const current = ads.map((a): SponsoredAd => (a.expiresAt < today ? { ...a, status: 'expired' } : a));
    return { text: `${JSON.stringify([...current, toSponsoredAd(order.ad, reference, today)], null, 2)}\n` };
  });
}

/* ------------------------------- Commande ------------------------------- */

/** Le site de l'annonceur répond-il, et la dernière adresse après redirection est-elle acceptable ? */
async function checkLive(target: string): Promise<string | null> {
  try {
    const response = await fetch(target, { redirect: 'follow', signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; lien-annonceur)' } });
    await response.body?.cancel();
    const final = checkAdUrl(response.url || target);
    if (final) return `Cette adresse redirige vers une page refusée. ${final}`;
    // 401, 403 et 429 : beaucoup de sites écartent les robots, la page existe.
    return response.ok || [401, 403, 429].includes(response.status) ? null : `Cette page répond par une erreur ${response.status}.`;
  } catch {
    return 'Cette adresse ne répond pas.';
  }
}

async function createOrder(request: Request, env: Env, cors: Record<string, string>): Promise<Response> {
  if (request.headers.get('Origin') !== env.SITE_ORIGIN) return reply(403, { message: 'Origine refusée.' }, cors);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'inconnue';
  if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return reply(429, { message: 'Trop de tentatives. Réessayez dans une minute.' }, cors);

  const body = await request.text();
  if (body.length > MAX_BODY) return reply(413, { message: 'Commande trop longue.' }, cors);
  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return reply(400, { message: 'Commande illisible.' }, cors);
  }
  const { order, errors } = parseOrder(raw);
  if (!order) return reply(422, { errors }, cors);

  const urlField = order.pack === 'event' ? 'registrationUrl' : 'targetUrl';
  const dead = await checkLive(order.pack === 'event' ? order.event.registrationUrl : order.ad.targetUrl);
  if (dead) return reply(422, { errors: { [urlField]: dead } }, cors);

  if (order.pack !== 'event') {
    const ads = JSON.parse((await readFile(env, ADS_PATH)).text) as SponsoredAd[];
    const sponsor = toolSponsor(ads, order.ad.targetToolSlug, isoDay());
    if (sponsor) return reply(409, { errors: { targetToolSlug: `Ce calculateur est réservé jusqu'au ${sponsor.expiresAt.split('-').reverse().join('/')}.` } }, cors);
  }

  const reference = crypto.randomUUID().replaceAll('-', '');
  await env.ORDERS.put(`commande:${reference}`, JSON.stringify(order), { expirationTtl: ORDER_TTL });
  return reply(201, { reference }, cors);
}

/* ------------------------------- Paiement ------------------------------- */

interface Payment {
  reference: string;
  /** Montant en centimes. */
  cents: number;
  currency: string;
}

/** Prévient sans jamais bloquer : une alerte perdue ne doit pas relancer un paiement déjà traité. */
async function alert(env: Env, event: string, details: Record<string, unknown>) {
  console.log(JSON.stringify({ event, ...details }));
  if (!env.ALERT_URL) return;
  try {
    await fetch(env.ALERT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, ...details }), signal: AbortSignal.timeout(5_000) });
  } catch {
    console.log(JSON.stringify({ event: 'alerte-non-envoyee' }));
  }
}

/** Une panne lève une erreur : le prestataire reçoit 500 et renvoie la notification plus tard. */
async function settle(env: Env, payment: Payment): Promise<Response> {
  const { reference, cents, currency } = payment;
  const stored = /^[0-9a-f]{32}$/.test(reference) ? await env.ORDERS.get(`commande:${reference}`) : null;
  if (!stored) {
    await alert(env, 'paiement-sans-commande', { reference: reference.slice(0, 64), cents, currency });
    return reply(200, { resultat: 'commande inconnue' });
  }
  const order = JSON.parse(stored) as AdOrder;
  if (currency.toLowerCase() !== 'usd' || cents < PACK_PRICES[order.pack] * 100) {
    await alert(env, 'montant-insuffisant', { reference, pack: order.pack, cents, currency });
    return reply(200, { resultat: 'montant insuffisant' });
  }
  const result = await publish(env, order, reference);
  // « occupe » : deux sociétés ont payé le même calculateur en même temps. À rembourser ou à déplacer à la main.
  if (result !== 'deja') await alert(env, result === 'publiee' ? 'annonce-publiee' : 'calculateur-deja-pris', { reference, order });
  return reply(200, { resultat: result });
}

async function stripeWebhook(request: Request, env: Env): Promise<Response> {
  const body = await request.text();
  const parts = (request.headers.get('Stripe-Signature') ?? '').split(',').map((p) => p.trim().split('='));
  const time = parts.find(([k]) => k === 't')?.[1] ?? '';
  const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v ?? '');
  if (!env.STRIPE_WEBHOOK_SECRET || !(await signed(env.STRIPE_WEBHOOK_SECRET, time, body, signatures))) return reply(400, { message: 'Signature refusée.' });

  const event = JSON.parse(body) as {
    type: string;
    livemode: boolean;
    data: { object: { client_reference_id?: string | null; payment_status?: string; amount_total?: number | null; currency?: string | null } };
  };
  const session = event.data.object;
  const paid = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type) && session.payment_status === 'paid';
  if (!paid) return reply(200, { resultat: 'ignoré' });
  if (!event.livemode && env.ALLOW_TEST_PAYMENTS !== 'true') return reply(200, { resultat: 'paiement de test ignoré' });
  return settle(env, { reference: session.client_reference_id ?? '', cents: session.amount_total ?? 0, currency: session.currency ?? '' });
}

/** Corps : {"reference":"…","amount":150,"currency":"USD","status":"paid"}. Signature : HMAC-SHA256 de « horodatage.corps ». */
async function relayWebhook(request: Request, env: Env): Promise<Response> {
  const body = await request.text();
  const ok = env.RELAY_SECRET && (await signed(env.RELAY_SECRET, request.headers.get('X-Timestamp') ?? '', body, [request.headers.get('X-Signature') ?? '']));
  if (!ok) return reply(400, { message: 'Signature refusée.' });
  const payment = JSON.parse(body) as { reference?: unknown; amount?: unknown; currency?: unknown; status?: unknown };
  if (payment.status !== 'paid') return reply(200, { resultat: 'ignoré' });
  return settle(env, { reference: String(payment.reference ?? ''), cents: Math.round(Number(payment.amount) * 100) || 0, currency: String(payment.currency ?? '') });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const cors = { 'Access-Control-Allow-Origin': env.SITE_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
    try {
      if (pathname === '/commande' && request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return reply(404, { message: 'Introuvable.' });
      if (pathname === '/commande') return await createOrder(request, env, cors);
      if (pathname === '/webhook/stripe') return await stripeWebhook(request, env);
      if (pathname === '/webhook/signe') return await relayWebhook(request, env);
      return reply(404, { message: 'Introuvable.' });
    } catch (error) {
      console.error(error instanceof Error ? error.message : 'Erreur inconnue');
      return reply(500, { message: "Le service est indisponible. Réessayez dans un instant." }, pathname === '/commande' ? cors : {});
    }
  },
};
