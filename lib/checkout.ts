import type { PackId } from './ad-orders.ts';

const https = (raw: string | undefined) => {
  const value = (raw ?? '').trim();
  return URL.canParse(value) && new URL(value).protocol === 'https:' ? value : null;
};

/** Pages de paiement, une par formule. Écrites en toutes lettres : Next.js ne remplace que les noms complets. */
const LINKS: Record<PackId, string | null> = {
  event: https(process.env.NEXT_PUBLIC_CHECKOUT_EVENT_URL),
  tool: https(process.env.NEXT_PUBLIC_CHECKOUT_TOOL_URL),
  full: https(process.env.NEXT_PUBLIC_CHECKOUT_FULL_URL),
};

/** Service qui enregistre l'annonce avant le paiement (automation/self-serve-ads). */
export const ORDER_API = https(process.env.NEXT_PUBLIC_ADS_API_URL)?.replace(/\/$/, '') ?? null;

/**
 * Le paiement en ligne exige les deux : sans le service, un client paierait une annonce
 * dont le contenu n'arriverait nulle part. La page propose alors une commande par email.
 */
export const canPayOnline = (pack: PackId, links = LINKS, api = ORDER_API) => Boolean(links[pack] && api);

/** Stripe transmet au webhook `client_reference_id` ; les autres prestataires reçoivent `reference`. */
export function checkoutUrl(pack: PackId, reference: string, links = LINKS): string {
  const url = new URL(links[pack]!);
  url.searchParams.set(url.hostname === 'stripe.com' || url.hostname.endsWith('.stripe.com') ? 'client_reference_id' : 'reference', reference);
  return url.href;
}
