import type { Metadata } from 'next';
import Link from 'next/link';
import { AdOrder } from '@/components/AdOrder';
import { B2bForm } from '@/components/B2bForm';
import { Breadcrumb } from '@/components/Breadcrumb';
import { COMPANY_INFO } from '@/lib/company';
import { pageMetadata } from '@/lib/seo';
import { getToolSponsor } from '@/lib/sponsors';
import { LIVE_TOOLS } from '@/lib/tools';

export const metadata: Metadata = pageMetadata({
  title: 'Annonceurs et partenariats B2B',
  description: 'Sponsoriser un calculateur, la newsletter ou un événement sur MonKalkulo : trois formules en ligne pour toucher un public francophone en France, Suisse, Québec et Afrique.',
  path: '/partenaires-b2b',
  ogSlug: 'accueil',
});

const AUDIENCE = [
  ['Décideurs financiers et investisseurs', "Ils comparent un achat et une location, mesurent un rendement ou préparent un financement."],
  ['Salariés en mobilité', 'Ils évaluent une offre en France, en Suisse ou au Québec, et cherchent une banque, une assurance ou un logement.'],
  ['Freelances et dirigeants', 'Ils fixent leur tarif, choisissent un statut et s’équipent en outils de gestion.'],
  ['Afrique francophone', 'Un public entrepreneur et étudiant, avec l’ancrage de notre société à Kinshasa.'],
];

/** Calculateurs déjà sponsorisés à la date de la compilation. */
const TAKEN = Object.fromEntries(LIVE_TOOLS.flatMap((t) => { const ad = getToolSponsor(t.slug); return ad ? [[t.slug, ad.expiresAt]] : []; }));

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

      <section aria-labelledby="offres" className="relative mt-16">
        {/* Ancres des liens et des emails : elles choisissent la formule. */}
        <span id="sponsoriser-outil" className="absolute top-0" />
        <span id="soumettre-evenement" className="absolute top-0" />
        <span id="pack-complet" className="absolute top-0" />
        <h2 id="offres" className="text-2xl font-bold tracking-tight">Créez votre annonce en trois étapes</h2>
        <AdOrder taken={TAKEN} />
        <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-600">
          Chaque contenu payé porte la mention « Sponsorisé » ou « Événement Sponsorisé ». Un sponsor n&apos;influence jamais les formules ni les
          résultats des calculateurs. Nous pouvons refuser ou retirer une annonce trompeuse ou contraire aux règles du pays visé.
        </p>
      </section>

      <section aria-labelledby="demande" className="relative mt-16 max-w-3xl">
        <span id="sponsoriser-newsletter" className="absolute top-0" />
        <h2 id="demande" className="text-2xl font-bold tracking-tight">Une autre demande ?</h2>
        <p className="mt-2 mb-5 leading-7 text-slate-600">
          Newsletter seule, annonce simple d&apos;un événement, campagne sur plusieurs calculateurs : décrivez votre projet. Le formulaire prépare un email
          pour <a href={`mailto:${COMPANY_INFO.email}`} className="text-trust underline">{COMPANY_INFO.email}</a>.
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
