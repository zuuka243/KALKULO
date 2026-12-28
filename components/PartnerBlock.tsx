import { ArrowRight } from 'lucide-react';
import { getAffiliate, type AffiliateCategory } from '@/lib/affiliates';

/** Encart partenaire du blog. Invisible tant que le partenaire n'est pas activé dans lib/affiliates.ts. */
export function PartnerBlock({ category }: { category: AffiliateCategory | null }) {
  const partner = getAffiliate(category);
  if (!partner) return null;
  return (
    <aside aria-label="Publicité, lien partenaire" className="mt-10 rounded-2xl border border-line bg-trust-soft p-5 sm:p-6">
      <p className="text-sm text-slate-600">Publicité · Lien partenaire</p>
      <p className="mt-1 text-lg font-semibold">{partner.title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-700">{partner.text}</p>
      <a href={partner.url} target="_blank" rel="sponsored nofollow noopener" className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-trust hover:underline">
        {partner.cta} <ArrowRight aria-hidden="true" className="size-4" />
      </a>
      <p className="mt-2 text-xs leading-5 text-slate-600">
        Kalkulo peut recevoir une commission si vous passez par ce lien, sans coût supplémentaire pour vous.
      </p>
    </aside>
  );
}
