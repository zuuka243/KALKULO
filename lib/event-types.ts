/** Types et libellés des événements, séparés des données pour ne pas envoyer deux fois la liste au navigateur. */
export const EVENT_REGIONS = {
  AFRIQUE: 'Afrique & Grands Lacs',
  EUROPE: 'Europe FR/CH',
  AMERIQUE_NORD: 'Québec/Canada',
  EN_LIGNE: 'En ligne',
} as const;
export type EventRegion = keyof typeof EVENT_REGIONS;

export const EVENT_CATEGORIES = ['Finance & Investissement', 'Entrepreneuriat & Tech', 'Emploi & Expatriation', 'Formation'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const PRICE_TYPES = ['Gratuit', 'Payant'] as const;
export type PriceType = (typeof PRICE_TYPES)[number];

export interface KalkuloEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Date et heure du lieu, avec le décalage horaire : 2027-04-15T09:00+01:00. */
  startDate: string;
  endDate: string;
  location: string;
  region: EventRegion;
  category: EventCategory;
  priceType: PriceType;
  organizer: string;
  /** Adresse https de l'organisateur ; vide pour un exemple. */
  registrationUrl: string;
  /** Mise en avant payée par l'organisateur. */
  featured: boolean;
  /** Événement fictif : étiqueté comme tel, sans données structurées ni indexation. */
  example?: boolean;
}

export interface EventFilters {
  region: EventRegion | 'ALL';
  category: EventCategory | 'ALL';
  price: PriceType | 'ALL';
}

export const filterEvents = (events: readonly KalkuloEvent[], f: EventFilters) =>
  events.filter((e) => (f.region === 'ALL' || e.region === f.region) && (f.category === 'ALL' || e.category === f.category) && (f.price === 'ALL' || e.priceType === f.price));

export const eventPath = (e: Pick<KalkuloEvent, 'slug'>) => `/evenements/${e.slug}`;

const day = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...options });
const LONG: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };

/** Dates et heures du lieu de l'événement, quel que soit le fuseau du visiteur. */
export function formatEventDate({ startDate, endDate }: Pick<KalkuloEvent, 'startDate' | 'endDate'>): string {
  if (startDate.slice(0, 10) !== endDate.slice(0, 10)) return `Du ${day(startDate, LONG)} au ${day(endDate, LONG)}`;
  return `${day(startDate, LONG)}, de ${startDate.slice(11, 16).replace(':', ' h ')} à ${endDate.slice(11, 16).replace(':', ' h ')}`;
}
