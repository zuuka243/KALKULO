/** Commandes en libre-service : formules, contrôle du contenu et transformation en fiche publiée. Partagé avec le webhook. */
import { B2B_PRICES } from './b2b.ts';
import { EVENT_CATEGORIES, EVENT_REGIONS, PRICE_TYPES, type KalkuloEvent } from './event-types.ts';
import { AD_DAYS, addDays, adErrors, checkAdUrl, checkText, type AdDraft, type FieldErrors, type SponsoredAd } from './sponsor-ads.ts';

export type PackId = 'event' | 'tool' | 'full';

/** Prix en USD. Le webhook refuse un paiement inférieur. */
export const PACK_PRICES: Record<PackId, number> = { event: B2B_PRICES.event, tool: B2B_PRICES.sponsor, full: B2B_PRICES.full };
export const isPack = (id: unknown): id is PackId => typeof id === 'string' && Object.hasOwn(PACK_PRICES, id);

/** Fuseaux proposés pour un événement ; le décalage (heure d'été comprise) est calculé à la date choisie. */
export const TIME_ZONES = {
  'Africa/Kinshasa': 'Kinshasa, Douala, Libreville',
  'Africa/Lubumbashi': 'Lubumbashi, Bujumbura, Kigali',
  'Africa/Abidjan': 'Abidjan, Dakar, Lomé',
  'Africa/Casablanca': 'Casablanca',
  'Africa/Tunis': 'Tunis, Alger',
  'Europe/Paris': 'Paris, Bruxelles, Genève',
  'America/Toronto': 'Montréal, Québec, Toronto',
} as const;

export interface EventDraft {
  title: string;
  description: string;
  /** Heure du lieu, sans décalage : 2027-04-15T09:00. */
  start: string;
  end: string;
  timeZone: string;
  location: string;
  region: string;
  category: string;
  priceType: string;
  organizer: string;
  registrationUrl: string;
}

export const EVENT_LIMITS = { title: 80, description: 200, location: 80, organizer: 60 } as const;

export type AdOrder = { pack: 'event'; event: EventDraft } | { pack: 'tool' | 'full'; ad: AdDraft };

/** 2027-04-15T09:00 à Paris devient 2027-04-15T09:00+02:00. */
export function withOffset(local: string, timeZone: string): string {
  const offsetAt = (ms: number) => {
    const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(ms).find((p) => p.type === 'timeZoneName')!.value;
    return name === 'GMT' ? '+00:00' : name.slice(3);
  };
  const minutes = (o: string) => (o[0] === '-' ? -1 : 1) * (Number(o.slice(1, 3)) * 60 + Number(o.slice(4, 6)));
  const wall = Date.parse(`${local}:00Z`);
  // Le second passage corrige les heures proches d'un changement d'heure.
  const first = offsetAt(wall);
  return `${local}${offsetAt(wall - minutes(first) * 60_000)}`;
}

const isLocalTime = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v) && !Number.isNaN(Date.parse(`${v}:00Z`));

export function eventErrors(draft: Partial<Record<keyof EventDraft, unknown>>, now = Date.now()): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of Object.keys(EVENT_LIMITS) as (keyof typeof EVENT_LIMITS)[]) {
    const error = checkText(draft[field], EVENT_LIMITS[field]);
    if (error) errors[field] = error;
  }
  const url = typeof draft.registrationUrl === 'string' ? checkAdUrl(draft.registrationUrl) : 'Ce champ est obligatoire.';
  if (url) errors.registrationUrl = url;
  if (!Object.hasOwn(EVENT_REGIONS, String(draft.region))) errors.region = 'Choisissez une zone.';
  if (!(EVENT_CATEGORIES as readonly unknown[]).includes(draft.category)) errors.category = 'Choisissez une catégorie.';
  if (!(PRICE_TYPES as readonly unknown[]).includes(draft.priceType)) errors.priceType = 'Choisissez un accès.';
  if (!Object.hasOwn(TIME_ZONES, String(draft.timeZone))) errors.timeZone = 'Choisissez un fuseau horaire.';
  if (!isLocalTime(draft.start)) errors.start = 'Indiquez le début.';
  if (!isLocalTime(draft.end)) errors.end = 'Indiquez la fin.';
  if (errors.start || errors.end || errors.timeZone) return errors;
  const start = Date.parse(withOffset(draft.start as string, draft.timeZone as string));
  const end = Date.parse(withOffset(draft.end as string, draft.timeZone as string));
  if (start < now) errors.start = 'Le début est déjà passé.';
  else if (start > now + 548 * 86_400_000) errors.start = 'Choisissez une date dans les 18 prochains mois.';
  if (end <= start) errors.end = 'La fin doit suivre le début.';
  return errors;
}

export const orderErrors = (order: AdOrder): FieldErrors => (order.pack === 'event' ? eventErrors(order.event) : adErrors(order.ad));

/** Lit une commande reçue du navigateur et ne garde que les champs attendus. */
export function parseOrder(raw: unknown): { order: AdOrder | null; errors: FieldErrors } {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (!isPack(input.pack)) return { order: null, errors: { pack: 'Formule inconnue.' } };
  const source = (input.pack === 'event' ? input.event : input.ad) as Record<string, unknown> | undefined;
  const text = (key: string) => (typeof source?.[key] === 'string' ? (source[key] as string).trim() : '');
  const order: AdOrder =
    input.pack === 'event'
      ? {
          pack: 'event',
          event: {
            title: text('title'), description: text('description'), start: text('start'), end: text('end'), timeZone: text('timeZone'), location: text('location'),
            region: text('region'), category: text('category'), priceType: text('priceType'), organizer: text('organizer'), registrationUrl: text('registrationUrl'),
          },
        }
      : {
          pack: input.pack,
          ad: {
            advertiserName: text('advertiserName'), headline: text('headline'), ctaText: text('ctaText'), targetUrl: text('targetUrl'),
            targetToolSlug: text('targetToolSlug'), region: text('region') as AdDraft['region'],
          },
        };
  const errors = orderErrors(order);
  return Object.keys(errors).length > 0 ? { order: null, errors } : { order, errors };
}

/** L'identifiant vient de la référence de commande : un paiement notifié deux fois ne crée qu'une annonce. */
export const toSponsoredAd = (ad: AdDraft, reference: string, paidDay: string): SponsoredAd => ({
  id: `ad-${reference}`, ...ad, status: 'active', expiresAt: addDays(paidDay, AD_DAYS),
});

export function toEvent(e: EventDraft, reference: string): KalkuloEvent {
  const name = e.title.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
  return {
    id: `evt-${reference}`,
    slug: `${name || 'evenement'}-${reference.slice(0, 6)}`,
    featured: true,
    title: e.title,
    description: e.description,
    startDate: withOffset(e.start, e.timeZone),
    endDate: withOffset(e.end, e.timeZone),
    location: e.location,
    region: e.region as KalkuloEvent['region'],
    category: e.category as KalkuloEvent['category'],
    priceType: e.priceType as KalkuloEvent['priceType'],
    organizer: e.organizer,
    registrationUrl: e.registrationUrl,
  };
}
