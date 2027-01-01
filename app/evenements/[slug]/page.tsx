import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { EventBadges } from '@/components/EventBadges';
import { JsonLd } from '@/components/JsonLd';
import { eventPath, formatEventDate } from '@/lib/event-types';
import { ALL_EVENTS, eventLd, isOver } from '@/lib/events';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/** L'export statique exige au moins une page : celle-ci ne sert que si events.json est vide. */
const EMPTY = 'aucun';

export const generateStaticParams = () => (ALL_EVENTS.length > 0 ? ALL_EVENTS.map((e) => ({ slug: e.slug })) : [{ slug: EMPTY }]);

async function load({ params }: Props) {
  const { slug } = await params;
  if (slug === EMPTY) return null;
  return ALL_EVENTS.find((e) => e.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const e = await load(props);
  if (!e) return { title: 'Aucun événement', robots: { index: false } };
  const base = pageMetadata({ title: e.title, description: e.description, path: eventPath(e), ogSlug: 'accueil' });
  return e.example || isOver(e) ? { ...base, robots: { index: false } } : base;
}

export default async function EventPage(props: Props) {
  const e = await load(props);
  const back = <Link href="/evenements" className="font-semibold text-trust hover:underline">Voir tous les événements</Link>;
  if (!e) return <div className="mx-auto max-w-3xl px-4 pt-6"><h1 className="text-3xl font-extrabold tracking-tight">Aucun événement</h1><p className="mt-4">{back}</p></div>;
  const over = isOver(e);
  const facts = [['Date', formatEventDate(e)], ['Lieu', e.location], ['Catégorie', e.category], ['Accès', e.priceType], ['Organisation', e.organizer]];
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Événements', path: '/evenements' }, { name: e.title, path: eventPath(e) }]} />
      <article>
        <div className="mt-5"><EventBadges event={e} /></div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{e.title}</h1>
        <p className="mt-4 text-lg leading-8 text-slate-700">{e.description}</p>
        <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white px-5 shadow-card">
          {facts.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-x-4 py-3 sm:flex-row">
              <dt className="w-32 shrink-0 text-sm leading-6 text-slate-600">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {e.example ? (
          <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Cet événement est fictif. Il montre la présentation d&apos;une annonce : aucune inscription n&apos;est possible.{' '}
            <Link href="/partenaires-b2b#soumettre-evenement" className="font-semibold underline">Publier un événement réel</Link>
          </p>
        ) : over ? (
          <p className="mt-6 font-medium text-slate-700">Cet événement est terminé.</p>
        ) : (
          <>
            <a href={e.registrationUrl} target="_blank" rel={`${e.featured ? 'sponsored ' : ''}nofollow noopener`} className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 font-semibold text-navy transition-colors duration-150 hover:bg-action-hover">
              S&apos;inscrire sur le site de l&apos;organisateur <ArrowUpRight aria-hidden="true" className="size-5" />
            </a>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Informations transmises par l&apos;organisateur. Vérifiez la date et les conditions sur son site avant de vous déplacer.
            </p>
          </>
        )}
      </article>
      <p className="mt-10">{back}</p>
      {!e.example && !over && <JsonLd data={eventLd(e, absoluteUrl(eventPath(e)))} />}
    </div>
  );
}
