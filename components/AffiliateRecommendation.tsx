import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTool, toolPath, type CategorySlug } from '@/lib/tools';

interface Offer {
  title: string;
  text: string;
  cta: string;
  partnerUrl?: string;
  /** Affiché tant qu'aucun lien partenaire n'est configuré. */
  fallback: { title: string; text: string; cta: string; tool: string };
}

const OFFERS = {
  credit: {
    title: 'Comparer les taux avec un courtier',
    text: 'Un écart de quelques dixièmes de point change nettement le coût total. Comparez plusieurs offres avant de signer.',
    cta: 'Comparer les taux',
    partnerUrl: process.env.NEXT_PUBLIC_AFFILIATE_CREDIT_URL,
    fallback: {
      title: 'Préparer votre apport',
      text: "Un apport plus élevé réduit le capital emprunté et les intérêts. Estimez le temps qu'il faut pour le constituer.",
      cta: "Simuler l'épargne",
      tool: 'interets-composes',
    },
  },
  savings: {
    title: 'Comparer les banques en ligne',
    text: "Comparez les taux, les frais et les conditions de retrait avant de choisir où placer votre argent.",
    cta: 'Voir les comptes',
    partnerUrl: process.env.NEXT_PUBLIC_AFFILIATE_SAVINGS_URL,
    fallback: {
      title: 'Évaluer un projet immobilier',
      text: 'Votre revenu et votre épargne en main, estimez la mensualité et le coût total d’un prêt.',
      cta: 'Simuler un prêt',
      tool: 'pret-immobilier',
    },
  },
  invoicing: {
    title: 'Simplifier votre facturation',
    text: 'Un logiciel de facturation applique les bons taux et prépare vos déclarations.',
    cta: 'Comparer les logiciels',
    partnerUrl: process.env.NEXT_PUBLIC_AFFILIATE_INVOICING_URL,
    fallback: {
      title: 'Passer du brut au net',
      text: 'Vous facturez ou vous embauchez ? Estimez aussi ce que représente un salaire après cotisations.',
      cta: 'Calculer un salaire',
      tool: 'salaire-brut-net',
    },
  },
  health: {
    title: 'Suivre votre alimentation et votre activité',
    text: "Une application de nutrition ou de sport aide à garder un rythme régulier. En cas de doute sur votre santé, parlez-en d'abord à un professionnel.",
    cta: "Voir l'application",
    partnerUrl: process.env.NEXT_PUBLIC_AFFILIATE_HEALTH_URL,
    fallback: {
      title: 'Mesurer une évolution',
      text: 'Exprimez une variation de poids, de distance ou de calories en pourcentage.',
      cta: 'Calculer une variation',
      tool: 'calculateur-pourcentage',
    },
  },
} satisfies Record<string, Offer>;

export type OfferId = keyof typeof OFFERS;

/** Offre par défaut de chaque catégorie. Une page peut en choisir une autre avec `offer`. */
const BY_CATEGORY: Partial<Record<CategorySlug, OfferId>> = { finance: 'savings', sante: 'health' };

/**
 * Recommandation contextuelle. Avec un lien partenaire, la mention « Publicité » et
 * `rel="sponsored"` sont automatiques ; sans lien, elle renvoie vers un autre outil.
 */
export function AffiliateRecommendation({ category, offer: chosen }: { category: CategorySlug; offer?: OfferId }) {
  const id = chosen ?? BY_CATEGORY[category];
  if (!id) return null;
  const offer: Offer = OFFERS[id];
  const { partnerUrl } = offer;
  const content = partnerUrl ? offer : offer.fallback;
  const link = 'mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-trust hover:underline';

  return (
    <aside aria-label={partnerUrl ? 'Publicité, lien partenaire' : 'Aller plus loin'} className="mt-8 mb-8 rounded-2xl border border-line bg-trust-soft p-5 sm:p-6">
      <p className="text-sm text-slate-600">{partnerUrl ? 'Publicité · Lien partenaire rémunéré' : 'Aller plus loin'}</p>
      <p className="mt-1 text-lg font-semibold">{content.title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-700">{content.text}</p>
      {partnerUrl ? (
        <a href={partnerUrl} target="_blank" rel="sponsored nofollow noopener" className={link}>
          {content.cta} <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      ) : (
        <Link href={toolPath(getTool(offer.fallback.tool))} className={link}>
          {content.cta} <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </aside>
  );
}
