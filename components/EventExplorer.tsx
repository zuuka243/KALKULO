'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarDays, MapPin } from 'lucide-react';
import { EVENT_CATEGORIES, EVENT_REGIONS, PRICE_TYPES, eventPath, filterEvents, formatEventDate, type EventFilters, type KalkuloEvent } from '@/lib/event-types';
import { EventBadges } from './EventBadges';

const ALL: EventFilters = { region: 'ALL', category: 'ALL', price: 'ALL' };
const same = (values: readonly string[]) => values.map((v) => [v, v] as const);
const GROUPS = [
  { key: 'region', label: 'Zone géographique', all: 'Tous', options: Object.entries(EVENT_REGIONS) },
  { key: 'category', label: 'Catégorie', all: 'Toutes', options: same(EVENT_CATEGORIES) },
  { key: 'price', label: 'Accès', all: 'Tous', options: same(PRICE_TYPES) },
] as const;

export function EventExplorer({ events }: { events: KalkuloEvent[] }) {
  const [filters, setFilters] = useState(ALL);
  const shown = filterEvents(events, filters);
  const featured = shown.filter((e) => e.featured);
  const others = shown.filter((e) => !e.featured);
  return (
    <>
      <div className="grid gap-5 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-6">
        {GROUPS.map((g) => (
          <fieldset key={g.key} className="min-w-0">
            <legend className="mb-2 text-sm font-medium">{g.label}</legend>
            <div className="flex flex-wrap gap-2">
              {[['ALL', g.all] as const, ...g.options].map(([value, label]) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-trust">
                  <input type="radio" name={`filtre-${g.key}`} checked={filters[g.key] === value} onChange={() => setFilters({ ...filters, [g.key]: value })} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <p role="status" className="mt-5 text-sm text-slate-600">
        {shown.length === 0 ? 'Aucun événement ne correspond à ces filtres.' : `${shown.length} événement${shown.length > 1 ? 's' : ''}`}
      </p>
      {shown.length === 0 && (
        <button type="button" onClick={() => setFilters(ALL)} className="mt-2 min-h-11 font-semibold text-trust hover:underline">Effacer les filtres</button>
      )}
      {featured.length > 0 && (
        <section aria-labelledby="a-la-une" className="mt-6">
          <h2 id="a-la-une" className="text-2xl font-bold tracking-tight">À la une</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">{featured.map((e) => <li key={e.id}><EventCard event={e} /></li>)}</ul>
        </section>
      )}
      {others.length > 0 && (
        <section aria-labelledby="a-venir" className="mt-10">
          <h2 id="a-venir" className="text-2xl font-bold tracking-tight">Tous les événements à venir</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">{others.map((e) => <li key={e.id}><EventCard event={e} /></li>)}</ul>
        </section>
      )}
    </>
  );
}

function EventCard({ event: e }: { event: KalkuloEvent }) {
  return (
    <article className={`relative flex h-full flex-col rounded-2xl border p-5 shadow-card transition duration-150 hover:shadow-lift ${e.featured ? 'border-trust/30 bg-trust-soft' : 'border-line bg-white hover:border-slate-300'}`}>
      <EventBadges event={e} />
      <h3 className="mt-3 text-lg leading-snug font-semibold tracking-tight">
        <Link href={eventPath(e)} className="after:absolute after:inset-0 after:rounded-2xl">{e.title}</Link>
      </h3>
      <p className="mt-1 text-sm text-slate-600">{e.category}</p>
      <p className="mt-2 text-sm leading-6 text-slate-700">{e.description}</p>
      <ul className="mt-auto space-y-1.5 pt-4 text-sm text-slate-700">
        <li className="flex gap-2"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-trust" /><time dateTime={e.startDate}>{formatEventDate(e)}</time></li>
        <li className="flex gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-trust" />{e.location}</li>
      </ul>
    </article>
  );
}
