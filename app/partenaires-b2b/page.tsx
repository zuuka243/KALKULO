import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Check, Mail, MousePointerClick, type LucideIcon } from 'lucide-react';
import { B2bForm } from '@/components/B2bForm';
import { Breadcrumb } from '@/components/Breadcrumb';
import { B2B_PRICES, type B2bRequest } from '@/lib/b2b';
import { COMPANY_INFO } from '@/lib/company';
import { NEWSLETTER } from '@/lib/newsletter';
import { pageMetadata } from '@/lib/seo';
import { LIVE_TOOLS } from '@/lib/tools';

export const metadata: Metadata = pageMetadata({
  title: 'Annonceurs et partenariats B2B',
  description: 'Sponsoriser un calculateur, la newsletter ou un événement sur MonKalkulo : trois offres pour toucher un public francophone en France, Suisse, Québec et Afrique.',
  path: '/partenaires-b2b',
  ogSlug: 'accueil',
});

const AUDIENCE = [
  ['Décideurs financiers et investisseurs', "Ils comparent un achat et une location, mesurent un rendement ou préparent un financement."],
  ['Salariés en mobilité', 'Ils évaluent une offre en France, en Suisse ou au Québec, et cherchent une banque, une assurance ou un logement.'],
  ['Freelances et dirigeants', 'Ils fixent leur tarif, choisissent un statut et s’équipent en outils de gestion.'],
  ['Afrique francophone', 'Un public entrepreneur et étudiant, avec l’ancrage de notre société à Kinshasa.'],
];

const OFFERS: { icon: LucideIcon; request: B2bRequest; title: string; text: string; points: string[]; price?: string; soon?: boolean }[] = [
  {
    icon: MousePointerClick,
    request: 'sponsoriser-outil',
    title: "Sponsoring d'Outil Exclusif",
    text: 'Votre marque seule sur le calculateur de votre choix.',
    price: `${B2B_PRICES.sponsor} USD par mois`,
    points: ['Bannière et encart sous les résultats', 'Ciblage par pays : France, Suisse ou Québec', 'Un seul sponsor par calculateur'],
  },
  {
    icon: Mail,
    request: 'sponsoriser-newsletter',
    title: 'Sponsoring Newsletter & Relance Email',
    text: "Un encart dédié dans l'envoi hebdomadaire.",
    points: ['Texte, lien et visuel à vos couleurs', "Choix du centre d'intérêt des abonnés", 'Relance en option dans un envoi suivant'],
    soon: !NEWSLETTER,
  },
  {
    icon: CalendarDays,
    request: 'soumettre-evenement',
    title: 'Pack Événement « À la Une »',
    text: "Votre événement en tête de l'agenda.",
    price: `${B2B_PRICES.event} USD par événement`,
    points: ['Position en haut de la page Événements', 'Fiche dédiée, lisible par Google', 'Relais dans la newsletter'],
  },
];

export default function B2bPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Annonceurs & B2B', path: '/partenaires-b2b' }]} />
      <header className="mt-6 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Touchez des lecteurs au moment où ils décident</h1>
        <p className="mt-4 text-lg leading-8 text-slate-600">
          MonKalkulo réunit {LIVE_TOOLS.length} calculateurs gratuits et des guides chiffrés. On y vient pour préparer un achat, une embauche, un départ ou un
          investissement.
        </p>
      </header>

      <section aria-labelledby="audience" className="mt-14">
        <h2 id="audience" className="text-2xl font-bold tracking-tight">À qui vous parlez</h2>
        <dl className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {AUDIENCE.map(([name, text]) => (
            <div key={name}>
              <dt className="font-semibold">{name}</dt>
              <dd className="mt-1 leading-7 text-slate-600">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm leading-6 text-slate-600">Le site a ouvert fin décembre 2026. Nous communiquons les chiffres de fréquentation disponibles sur demande.</p>
      </section>

      <section aria-labelledby="offres" className="mt-16">
        <h2 id="offres" className="text-2xl font-bold tracking-tight">Trois offres</h2>
        <ul className="mt-5 grid gap-4 lg:grid-cols-3">
          {OFFERS.map(({ icon: Icon, request, title, text, points, price, soon }) => (
            <li key={request} className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <Icon aria-hidden="true" className="size-6 text-trust" />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-slate-600">{text}</p>
              <ul className="mt-4 mb-5 space-y-2 text-sm leading-6 text-slate-700">
                {points.map((p) => <li key={p} className="flex gap-2"><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald-700" />{p}</li>)}
              </ul>
              {soon && <p className="mb-3 text-sm leading-6 text-slate-600">La newsletter ouvre bientôt : les réservations sont possibles dès maintenant.</p>}
              <p className={`mt-auto font-semibold ${price ? 'text-lg' : 'text-sm'}`}>{price ?? 'Tarif sur devis'}</p>
              {/* Lien natif : il déclenche hashchange, que le formulaire écoute. */}
              <a href={`#${request}`} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-trust hover:underline">
                {price ? 'Faire une demande' : 'Demander un devis'} <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-600">
          Chaque contenu payé porte la mention « Publicité » ou « Événement Sponsorisé ». Un sponsor n&apos;influence jamais les formules ni les
          résultats des calculateurs. Nous pouvons refuser une annonce trompeuse ou contraire aux règles du pays visé.
        </p>
      </section>

      <section aria-labelledby="demande" className="relative mt-16 max-w-3xl">
        {/* Une ancre par demande, toutes au début du formulaire. */}
        <span id="sponsoriser-outil" className="absolute top-0" />
        <span id="sponsoriser-newsletter" className="absolute top-0" />
        <span id="soumettre-evenement" className="absolute top-0" />
        <h2 id="demande" className="text-2xl font-bold tracking-tight">Parlons de votre projet</h2>
        <p className="mt-2 mb-5 leading-7 text-slate-600">
          Une offre ou un événement à publier : remplissez le formulaire, il prépare un email pour{' '}
          <a href={`mailto:${COMPANY_INFO.email}`} className="text-trust underline">{COMPANY_INFO.email}</a>.
        </p>
        <B2bForm />
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Offres proposées par {COMPANY_INFO.legalName}. Vos informations servent uniquement à traiter votre demande :{' '}
          <Link href="/politique-de-confidentialite" className="underline">politique de confidentialité</Link>.
        </p>
      </section>
    </div>
  );
}
