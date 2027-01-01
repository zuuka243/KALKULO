import { ArrowUpRight } from 'lucide-react';
import type { AdDraft, AdRegion } from '@/lib/sponsor-ads';
import { getSponsoredAd } from '@/lib/sponsors';

/** Annonce payée d'un calculateur, ou rien. `regions` : pays choisi par le visiteur, s'il y en a un. */
export function SponsoredSlot({ toolSlug, regions = [] }: { toolSlug: string; regions?: AdRegion[] }) {
  const ad = getSponsoredAd(toolSlug, regions);
  return ad && <SponsoredCard ad={ad} className="mb-4" />;
}

/** La même carte sert d'aperçu sur la page Annonceurs, sans lien actif. */
export function SponsoredCard({ ad, preview = false, className = '' }: { ad: Pick<AdDraft, 'advertiserName' | 'headline' | 'ctaText' | 'targetUrl'>; preview?: boolean; className?: string }) {
  const cta = 'mt-2 inline-flex min-h-11 max-w-full items-center gap-1.5 font-semibold text-trust';
  const label = <><span className="min-w-0 break-words">{ad.ctaText}</span><ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></>;
  return (
    <aside aria-label="Publicité" className={`rounded-2xl border border-line bg-white px-5 pt-4 pb-2 shadow-card print:hidden ${className}`}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">Sponsorisé</span>
        <span className="min-w-0 break-words">Publicité de {ad.advertiserName}</span>
      </p>
      <p className="mt-2 leading-6 font-semibold break-words">{ad.headline}</p>
      {preview ? (
        <span className={cta}>{label}</span>
      ) : (
        <a href={ad.targetUrl} target="_blank" rel="sponsored noopener noreferrer" className={`${cta} hover:underline`}>{label}</a>
      )}
    </aside>
  );
}
