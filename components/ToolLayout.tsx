import { faqLd, toolLd, type Faq } from '@/lib/seo';
import { adMode, isAdFree } from '@/lib/ads';
import { getCategory, isDecisionTool, toolPath, type Tool } from '@/lib/tools';
import { AdSlot } from './AdSlot';
import { AffiliateRecommendation, type OfferId } from './AffiliateRecommendation';
import { Breadcrumb } from './Breadcrumb';
import { JsonLd } from './JsonLd';
import { LeadMagnetBanner } from './LeadMagnetModal';
import { NewsletterBox } from './NewsletterBox';
import { PrintFooter, PrintHeader } from './PrintReport';
import { RelatedCalculators } from './RelatedCalculators';

/**
 * Gabarit unique des pages outil : titre, publicité, grille 60/40 (saisie et
 * carte de résultat, voir ToolFrame), puis guide, FAQ et outils similaires.
 */
export function ToolLayout({ tool, calculator, offer, howItWorks, examples, faqs }: {
  tool: Tool;
  calculator: React.ReactNode;
  offer?: OfferId;
  howItWorks: React.ReactNode;
  examples: React.ReactNode;
  faqs: Faq[];
}) {
  const category = getCategory(tool.category);
  // La barre latérale accompagne la lecture : à côté du calculateur, elle écraserait la grille 60/40.
  const sidebar = (tool.category === 'finance' || tool.category === 'sante') && adMode('sidebar') !== 'off' && !isAdFree(toolPath(tool));
  // Ces outils s'impriment en bilan d'une page ou deux : saisie et résultats, sans le guide.
  const report = isDecisionTool(tool.slug);
  const screenOnly = report ? 'print:hidden' : '';
  return (
    <>
      <div className={`mx-auto max-w-6xl px-4 pt-6 ${report ? 'report' : ''}`}>
        {report && <PrintHeader />}
        <Breadcrumb
          crumbs={[
            { name: 'Accueil', path: '/' },
            { name: category.name, path: `/${category.slug}` },
            { name: tool.name, path: toolPath(tool) },
          ]}
        />
        <header className="mt-5 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{tool.h1}</h1>
          <p className="mt-3 text-lg text-slate-600 print:hidden">Gratuit, instantané et sans inscription</p>
        </header>
        <AdSlot placement="top" className="mt-8 mb-8" />
        {calculator}
        {report && <PrintFooter />}
        {report && <NewsletterBox variant="pdf-unlock" className="mt-8" />}
        {report && <LeadMagnetBanner className="mt-8" />}
        <div className={screenOnly}><AffiliateRecommendation category={tool.category} offer={offer} /></div>

        <div className={`mt-16 ${screenOnly} ${sidebar ? 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]' : ''}`}>
          <article className="prose-k mx-auto w-full max-w-3xl">
            <h2>Comment fonctionne ce calcul ?</h2>
            {howItWorks}
            <h2>Exemples concrets et tableau de référence</h2>
            {examples}
            <AdSlot placement="article" className="mt-12 mb-12" />
            <h2>Foire Aux Questions (FAQ)</h2>
            <div className="divide-y divide-line rounded-2xl border border-line bg-white px-5 shadow-card">
              {faqs.map((f) => (
                <details key={f.question} className="group">
                  <summary className="py-4 font-semibold transition-colors duration-150 hover:text-trust">{f.question}</summary>
                  <p className="!mt-0 !mb-5">{f.answer}</p>
                </details>
              ))}
            </div>
          </article>
          {sidebar && (
            <div className="hidden lg:block">
              <AdSlot placement="sidebar" className="sticky top-24" />
            </div>
          )}
        </div>
      </div>

      <div className="print:hidden"><RelatedCalculators tool={tool} /></div>
      <JsonLd data={toolLd(tool)} />
      <JsonLd data={faqLd(faqs)} />
    </>
  );
}

export function RefTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl border border-line bg-white shadow-card" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-sm">
        <caption className="px-4 py-3 text-left font-semibold">{caption}</caption>
        <thead>
          <tr className="border-y border-line text-slate-600">
            {head.map((h, i) => (
              <th key={h} scope="col" className={`px-4 py-2.5 font-medium ${i ? 'text-right' : 'text-left'}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.join('|')} className="border-t border-line first:border-t-0">
              {r.map((cell, i) =>
                i ? (
                  <td key={i} className="px-4 py-2.5 text-right whitespace-nowrap">{cell}</td>
                ) : (
                  <th key={i} scope="row" className="px-4 py-2.5 text-left font-medium">{cell}</th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
