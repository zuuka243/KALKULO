'use client';

import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { searchTools } from '@/lib/search';
import { CATEGORIES, LIVE_TOOLS, THEMES, type Tool } from '@/lib/tools';
import { ToolCard } from './ToolCard';

interface Filter {
  id: string;
  label: string;
  match: (tool: Tool) => boolean;
}

const ALL: Filter = { id: 'tous', label: 'Tous', match: () => true };
const FILTERS: Record<'theme' | 'category', Filter[]> = {
  theme: [ALL, ...Object.entries(THEMES).map(([id, label]) => ({ id, label, match: (t: Tool) => t.theme === id }))],
  category: [ALL, ...CATEGORIES.map((c) => ({ id: c.slug, label: c.name, match: (t: Tool) => t.category === c.slug })).filter((f) => LIVE_TOOLS.some(f.match))],
};

/** Grille des outils avec filtres, et recherche en option. Tous les liens sont dans le HTML généré. */
export function ToolExplorer({ by, examples, search = false }: { by: 'theme' | 'category'; examples: Record<string, string>; search?: boolean }) {
  const id = useId();
  const [selected, setSelected] = useState(ALL.id);
  const [query, setQuery] = useState('');
  const filters = FILTERS[by];
  const filter = filters.find((f) => f.id === selected) ?? ALL;
  const tools = (query.trim() ? searchTools(query) : LIVE_TOOLS).filter(filter.match);
  const count = `${tools.length} outil${tools.length > 1 ? 's' : ''}`;

  return (
    <div>
      {search && (
        <div className="mb-5 max-w-xl">
          <label htmlFor={`${id}-q`} className="mb-1.5 block text-sm font-medium">Rechercher par mot-clé ou par pays</label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-500" />
            <input
              id={`${id}-q`}
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suisse, loyer, impôt…"
              className="h-12 w-full rounded-xl border border-slate-400 bg-white pr-4 pl-12 text-lg text-navy placeholder:text-slate-500"
            />
          </div>
        </div>
      )}
      <div role="group" aria-label="Filtrer les outils" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === filter.id}
            onClick={() => setSelected(f.id)}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${f.id === filter.id ? 'border-navy bg-navy text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p role="status" className={search ? 'mt-4 text-sm text-slate-600' : 'sr-only'}>{count}</p>
      {tools.length > 0 ? (
        <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${search ? 'mt-3' : 'mt-6'}`}>
          {tools.map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t}><span className="block border-t border-line pt-3 text-sm leading-6 text-slate-700">{examples[t.slug]}</span></ToolCard>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-2xl border border-line bg-white p-6">
          <p className="text-slate-700">Aucun outil ne correspond à cette recherche.</p>
          <button type="button" onClick={() => { setQuery(''); setSelected(ALL.id); }} className="mt-2 min-h-11 font-semibold text-trust hover:underline">Afficher tous les outils</button>
        </div>
      )}
    </div>
  );
}
