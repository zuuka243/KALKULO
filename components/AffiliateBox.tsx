import { ArrowRight, BadgeCheck } from 'lucide-react';
import { getAffiliate, getToolAffiliate, type AffiliateCategory, type AffiliateRegion } from '@/lib/affiliates';
import type { DecisionTool } from '@/lib/tools';

type Props = { category: AffiliateCategory | null } | { tool: DecisionTool; regions: AffiliateRegion[] };

/**
 * Encart partenaire du blog (par catégorie) ou d'un simulateur (par outil et pays).
 * Invisible tant qu'aucun partenaire n'est activé dans lib/affiliates.ts. La mention
 * « Publicité » accompagne toujours le badge : la loi l'impose pour un lien rémunéré.
 */
export function AffiliateBox(props: Props) {
  const partner = 'tool' in props ? getToolAffiliate(props.tool, props.regions) : getAffiliate(props.category);
  if (!partner) return null;
  return (
    <aside aria-label="Publicité, lien partenaire" className="mt-8 rounded-2xl border border-line bg-trust-soft p-5 sm:p-6 print:hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-semibold text-trust">
          <BadgeCheck aria-hidden="true" className="size-4" /> Partenaire recommandé
        </span>
        Publicité · Lien partenaire rémunéré
      </div>
      <p className="mt-3 text-lg font-semibold">{partner.title}</p>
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
