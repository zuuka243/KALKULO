import type { Metadata } from 'next';
import Link from 'next/link';
import { Megaphone } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { EventExplorer } from '@/components/EventExplorer';
import { getUpcomingEvents } from '@/lib/events';
import { pageMetadata } from '@/lib/seo';

const description =
  'Finance, entrepreneuriat, emploi et formation : un agenda d’événements en Afrique, en Europe francophone, au Québec et en ligne, à filtrer en un clic.';

export const metadata: Metadata = pageMetadata({ title: 'Événements : finance, emploi et business', description, path: '/evenements', ogSlug: 'accueil' });

export default function EventsPage() {
  const events = getUpcomingEvents();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Événements', path: '/evenements' }]} />
      <div className="mt-6 mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">L&apos;agenda des événements</h1>
          <p className="mt-3 text-lg text-slate-600">{description}</p>
        </div>
        <Link href="/partenaires-b2b#soumettre-evenement" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-action px-6 font-semibold text-navy transition-colors duration-150 hover:bg-action-hover">
          <Megaphone aria-hidden="true" className="size-5" /> Publier ou sponsoriser un événement
        </Link>
      </div>
      {events.some((e) => e.example) && (
        <p className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          L&apos;agenda vient d&apos;ouvrir. Les événements marqués « Exemple » sont fictifs : ils montrent à quoi ressemblera votre annonce.
        </p>
      )}
      {events.length > 0 ? <EventExplorer events={events} /> : <p className="text-slate-700">Aucun événement à venir pour le moment.</p>}
    </div>
  );
}
