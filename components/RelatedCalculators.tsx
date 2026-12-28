import Link from 'next/link';
import { CATEGORIES, LIVE_TOOLS, similarTools, toolPath, type Tool } from '@/lib/tools';
import { ToolCard } from './ToolCard';

/**
 * Maillage interne : trois outils choisis en cartes, puis tous les autres par
 * thème. Chaque calculateur pointe ainsi vers tous les autres et vers les catégories.
 */
export function RelatedCalculators({ tool }: { tool: Tool }) {
  const featured = similarTools(tool);
  const shown = new Set([tool.slug, ...featured.map((t) => t.slug)]);
  const groups = CATEGORIES.map((category) => ({
    category,
    tools: LIVE_TOOLS.filter((t) => t.category === category.slug && !shown.has(t.slug)),
  })).filter((g) => g.tools.length > 0);

  return (
    <section aria-labelledby="outils-similaires" className="mx-auto mt-16 max-w-6xl px-4">
      <h2 id="outils-similaires" className="text-2xl font-bold tracking-tight">Outils similaires</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((t) => <li key={t.slug}><ToolCard tool={t} /></li>)}
      </ul>
      <h3 className="mt-10 text-lg font-semibold">Tous les autres calculateurs</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ category, tools }) => (
          <li key={category.slug}>
            <Link href={`/${category.slug}`} className="inline-block py-1 text-slate-600 hover:text-trust hover:underline">{category.name}</Link>
            <ul>
              {tools.map((t) => (
                <li key={t.slug}>
                  <Link href={toolPath(t)} className="inline-block py-1.5 font-semibold text-trust hover:underline">{t.name}</Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
