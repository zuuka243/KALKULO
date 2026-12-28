import { CATEGORIES, COUNTRY_NAMES, TOOLS, type Tool } from './tools.ts';

export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const INDEX = TOOLS.filter((t) => t.live).map((tool) => ({
  tool,
  name: normalize(tool.name),
  text: normalize([tool.name, tool.tagline, CATEGORIES.find((c) => c.slug === tool.category)?.name, ...tool.keywords, ...(tool.countries ?? []).map((c) => COUNTRY_NAMES[c])].join(' ')),
}));

/** Tous les mots doivent correspondre ; les noms d'outils passent devant les mots-clés. */
export function searchTools(query: string): Tool[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const first = words[0];
  const found = INDEX.filter((e) => words.every((w) => e.text.includes(w)));
  if (first) found.sort((a, b) => Number(b.name.includes(first)) - Number(a.name.includes(first)));
  return found.map((e) => e.tool);
}
