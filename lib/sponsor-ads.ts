/**
 * Règles des annonces sponsorisées, communes à la page Annonceurs, au site et au webhook
 * de paiement (automation/self-serve-ads). Aucune donnée ici : elles sont lues par lib/sponsors.ts.
 */
import { TOOLS, type Tool } from './tools.ts';

export const AD_REGIONS = { ALL: 'Tous les pays', FR: 'France', CH: 'Suisse', QC: 'Québec' } as const;
export type AdRegion = keyof typeof AD_REGIONS;

export interface SponsoredAd {
  id: string;
  advertiserName: string;
  headline: string;
  ctaText: string;
  targetUrl: string;
  /** Adresse courte d'un outil, ou « all » pour tous. */
  targetToolSlug: string;
  region: AdRegion;
  status: 'active' | 'expired';
  /** Dernier jour d'affichage, AAAA-MM-JJ. */
  expiresAt: string;
}

export type AdDraft = Omit<SponsoredAd, 'id' | 'status' | 'expiresAt'>;

export const AD_LIMITS = { advertiserName: 60, headline: 90, ctaText: 25, targetUrl: 300 } as const;
export const AD_DAYS = 30;

/** Outils où le visiteur choisit son pays : les seuls où une annonce peut viser un pays. */
const COUNTRY_TOOLS = [
  'salaire-brut-net', 'pret-immobilier', 'capacite-emprunt', 'louer-ou-acheter', 'rentabilite-locative', 'calculateur-tva', 'tjm-freelance',
  'comparateur-offre-emploi',
];

export const adRegions = (slug: string): AdRegion[] => (COUNTRY_TOOLS.includes(slug) ? ['ALL', 'FR', 'CH', 'QC'] : ['ALL']);

export const isoDay = (date = new Date()) => date.toISOString().slice(0, 10);

export function addDays(day: string, days: number): string {
  return isoDay(new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000));
}

/** Le jour d'expiration est encore affiché : l'annonceur a ses 30 jours entiers, quelle que soit l'heure du paiement. */
export const isAdActive = (ad: Pick<SponsoredAd, 'status' | 'expiresAt'>, today: string) => ad.status === 'active' && ad.expiresAt >= today;

/** Une annonce du pays choisi passe devant une annonce valable partout, et un outil précis devant « all ». */
export function pickAd(ads: readonly SponsoredAd[], slug: string, regions: readonly AdRegion[], today: string): SponsoredAd | null {
  const score = (ad: SponsoredAd) => (ad.targetToolSlug === slug ? 2 : 0) + (ad.region === 'ALL' ? 0 : 1);
  return (
    ads
      .filter((ad) => isAdActive(ad, today) && ['all', slug].includes(ad.targetToolSlug) && (ad.region === 'ALL' || regions.includes(ad.region)))
      .toSorted((a, b) => score(b) - score(a))[0] ?? null
  );
}

/** Un seul sponsor par calculateur, tous pays confondus : c'est ce que promet la page Annonceurs. */
export const toolSponsor = (ads: readonly SponsoredAd[], slug: string, today: string) =>
  ads.find((ad) => ad.targetToolSlug === slug && isAdActive(ad, today)) ?? null;

/* ------------------------------ Contrôles ------------------------------- */

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'cutt.ly', 'rebrand.ly', 'shorturl.at', 'rb.gy', 't.ly', 'lnkd.in', 'wa.me', 't.me'];
const RISKY_ENDINGS = ['zip', 'mov', 'tk', 'ml', 'ga', 'cf', 'gq', 'cam', 'rest', 'local', 'internal', 'test', 'onion'];

/** Message d'erreur, ou null si l'adresse est acceptable. Ce contrôle ne remplace pas un avis humain. */
export function checkAdUrl(raw: string): string | null {
  const value = raw.trim();
  if (!URL.canParse(value)) return 'Indiquez une adresse complète, qui commence par https://.';
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  const ending = host.split('.').at(-1)!;
  if (url.protocol !== 'https:') return "L'adresse doit commencer par https://.";
  if (value.length > AD_LIMITS.targetUrl) return `L'adresse dépasse ${AD_LIMITS.targetUrl} caractères.`;
  if (url.username || url.password || url.port) return "L'adresse ne doit contenir ni identifiant ni numéro de port.";
  // Un nom de domaine, pas une adresse IP ; « xn-- » cache souvent une imitation de marque.
  if (!host.includes('.') || !/^[a-z]{2,}$/.test(ending) || host.includes('xn--')) return 'Utilisez le nom de domaine de votre site.';
  if (SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) return "Indiquez l'adresse finale, sans raccourcisseur de lien.";
  if (RISKY_ENDINGS.includes(ending)) return 'Cette terminaison de domaine demande une vérification : écrivez-nous.';
  return null;
}

/** Sujets jamais publiés sans relecture : interdits par Google AdSense ou réservés à des sociétés agréées. */
const REVIEWED_TOPICS =
  /\b(casinos?|poker|paris? sportifs?|bookmakers?|loterie|crypto\w*|bitcoins?|nft|forex|cfd|trading|options? binaires?|rachats? de credits?|credits? sans justificatifs?|argent facile|sex\w*|porno\w*|escort\w*|viagra|cialis|cbd|cannabis|tabac|vapes?|vodka|whisky|armes? a feu|maigrir|minceur|voyance|marabouts?)\b/;

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Message d'erreur, ou null si le texte peut paraître sans relecture. */
export function checkAdText(text: string): string | null {
  if (/[<>{}[\]\\\p{Cc}]/u.test(text)) return 'Retirez les symboles de code.';
  if (/https?:|www\.|\S+@\S+\.\S+|(\+?\d[\s.-]?){8,}/i.test(text)) return "Retirez l'adresse, l'email ou le téléphone : le bouton mène à votre site.";
  if (/[!?]{2,}|\p{Extended_Pictographic}/u.test(text)) return 'Retirez les émojis et la ponctuation répétée.';
  const letters = text.replace(/\P{L}/gu, '');
  if (letters.length > 12 && letters === letters.toUpperCase()) return "N'écrivez pas tout en majuscules.";
  if (REVIEWED_TOPICS.test(plain(text))) return 'Ce sujet demande une vérification avant publication : écrivez-nous.';
  return null;
}

const ALL_TOOLS: readonly Tool[] = TOOLS;
export type FieldErrors = Partial<Record<string, string>>;

export function checkText(value: unknown, max: number): string | null {
  if (typeof value !== 'string' || value.trim().length < 2) return 'Ce champ est obligatoire.';
  if (value.trim().length > max) return `${max} caractères au maximum.`;
  return checkAdText(value.trim());
}

/** Erreurs par champ ; un objet vide signifie que l'annonce est acceptée. `all` n'est pas en vente. */
export function adErrors(draft: Partial<Record<keyof AdDraft, unknown>>): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of ['advertiserName', 'headline', 'ctaText'] as const) {
    const error = checkText(draft[field], AD_LIMITS[field]);
    if (error) errors[field] = error;
  }
  const url = typeof draft.targetUrl === 'string' ? checkAdUrl(draft.targetUrl) : 'Ce champ est obligatoire.';
  if (url) errors.targetUrl = url;
  const slug = String(draft.targetToolSlug ?? '');
  if (!ALL_TOOLS.some((t) => t.slug === slug && t.live)) errors.targetToolSlug = 'Choisissez un calculateur.';
  else if (!adRegions(slug).includes(draft.region as AdRegion)) errors.region = 'Ce calculateur ne permet pas de viser ce pays.';
  return errors;
}
