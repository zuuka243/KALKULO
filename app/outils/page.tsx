import type { Metadata } from 'next';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { ToolExplorer } from '@/components/ToolExplorer';
import { TOOL_EXAMPLES } from '@/lib/examples';
import { pageMetadata, toolListLd } from '@/lib/seo';
import { LIVE_TOOLS } from '@/lib/tools';

const description = `Les ${LIVE_TOOLS.length} calculateurs gratuits de MonKalkulo : salaire, crédit, immobilier, freelance, TVA, santé et vie pratique, pour la France, la Suisse et le Québec.`;

export const metadata: Metadata = pageMetadata({ title: `Nos ${LIVE_TOOLS.length} outils : calculateurs et simulateurs gratuits`, description, path: '/outils', ogSlug: 'accueil' });

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Nos outils', path: '/outils' }]} />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Nos {LIVE_TOOLS.length} outils</h1>
      <p className="mt-3 mb-8 max-w-2xl text-lg text-slate-600">
        Cherchez un mot, un pays ou choisissez une catégorie. Chaque carte montre un exemple de résultat.
      </p>
      <ToolExplorer by="category" examples={TOOL_EXAMPLES} search />
      <JsonLd data={toolListLd} />
    </div>
  );
}
