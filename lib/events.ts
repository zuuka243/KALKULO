import data from '../content/events/events.json' with { type: 'json' };
import type { KalkuloEvent } from './event-types.ts';

/** Annuaire complet, du plus proche au plus lointain. Le format est vérifié par tests/growth.test.ts. */
export const ALL_EVENTS = (data as KalkuloEvent[]).toSorted((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

/** Le site est recompilé chaque matin : un événement terminé quitte la liste le lendemain. */
export const isOver = (e: KalkuloEvent, now = new Date()) => Date.parse(e.endDate) < now.getTime();
export const getUpcomingEvents = (now = new Date()) => ALL_EVENTS.filter((e) => !isOver(e, now));

/** Fiches indexables : ni exemples, ni événements passés. */
export const getIndexableEvents = (now = new Date()) => getUpcomingEvents(now).filter((e) => !e.example);

/** Données structurées Event, à n'utiliser que pour un événement réel : Google sanctionne les événements fictifs. */
export const eventLd = (e: KalkuloEvent, url: string) => {
  const online = e.region === 'EN_LIGNE';
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    description: e.description,
    url,
    startDate: e.startDate,
    endDate: e.endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: `https://schema.org/${online ? 'Online' : 'Offline'}EventAttendanceMode`,
    location: online ? { '@type': 'VirtualLocation', url: e.registrationUrl } : { '@type': 'Place', name: e.location, address: e.location },
    organizer: { '@type': 'Organization', name: e.organizer },
    isAccessibleForFree: e.priceType === 'Gratuit',
    // Le prix d'un événement payant n'est pas connu de l'annuaire : on ne l'invente pas.
    ...(e.priceType === 'Gratuit' && { offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', url: e.registrationUrl, availability: 'https://schema.org/InStock' } }),
  };
};
