/**
 * Lecture des articles : en-tête YAML simplifié et Markdown courant (titres, listes,
 * tableaux, citations, gras, italique, liens). Suffisant pour content/blog/, sans dépendance.
 */
export type FrontValue = string | string[] | Record<string, string>[];

const unquote = (raw: string): string => {
  const s = raw.trim();
  if (s.startsWith('"') && s.endsWith('"') && s.length > 1) return s.slice(1, -1).replace(/\\"/g, '"');
  if (s.startsWith("'") && s.endsWith("'") && s.length > 1) return s.slice(1, -1).replace(/''/g, "'");
  return s;
};

/** Accepte `clé: valeur`, `clé: [a, b]` et une liste d'objets (`- question: …`). */
export function parseFrontmatter(source: string): { data: Record<string, FrontValue>; body: string } {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error('En-tête YAML absent ou mal fermé');
  const data: Record<string, FrontValue> = {};
  let list: Record<string, string>[] | null = null;
  for (const line of match[1]!.split('\n')) {
    if (!line.trim()) continue;
    const item = /^\s+(- )?\s*(\w+):\s*(.*)$/.exec(line);
    if (item && list) {
      if (item[1]) list.push({});
      const current = list.at(-1);
      if (!current) throw new Error(`Liste mal formée : ${line}`);
      current[item[2]!] = unquote(item[3]!);
      continue;
    }
    const pair = /^(\w+):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`Ligne illisible : ${line}`);
    const [, key, value] = pair as unknown as [string, string, string];
    list = null;
    if (value === '') data[key] = list = [];
    else if (value.startsWith('[')) data[key] = value.slice(1, -1).split(',').map(unquote).filter(Boolean);
    else data[key] = unquote(value);
  }
  return { data, body: match[2]!.trim() };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Renvoie l'adresse finale, ou null pour n'afficher que le texte (page pas encore en ligne). */
export type LinkResolver = (href: string) => string | null;

function inline(text: string, resolve: LinkResolver): string {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
      const url = resolve(href.replace(/&amp;/g, '&'));
      if (!url) return label;
      const external = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escapeHtml(url)}"${external}>${label}</a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    // Espaces insécables : un nombre reste avec son unité, une ponctuation avec son mot.
    .replace(/ ([:;?!»%€$])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/(\d) (?=(?:CHF|kWh|kcal|kg|ans?|mois|jours?|h)\b)/g, '$1\u00a0');
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function renderMarkdown(markdown: string, resolve: LinkResolver): string {
  const md = (s: string) => inline(s, resolve);
  return markdown
    .split(/\n{2,}/)
    .map((raw) => {
      const block = raw.trim();
      const lines = block.split('\n');
      const heading = /^(#{2,3}) (.+)$/.exec(block);
      if (heading) return `<h${heading[1]!.length}>${md(heading[2]!)}</h${heading[1]!.length}>`;
      if (lines.length > 2 && /^\|[\s:|-]+\|$/.test(lines[1]!)) {
        const [head, , ...rows] = lines;
        const th = cells(head!).map((c) => `<th scope="col">${md(c)}</th>`).join('');
        const tr = rows
          .map((r) => `<tr>${cells(r).map((c, i) => (i ? `<td>${md(c)}</td>` : `<th scope="row">${md(c)}</th>`)).join('')}</tr>`)
          .join('');
        return `<div class="table-scroll" role="region" aria-label="Tableau" tabindex="0"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
      }
      if (lines.every((l) => /^- /.test(l))) return `<ul>${lines.map((l) => `<li>${md(l.slice(2))}</li>`).join('')}</ul>`;
      if (lines.every((l) => /^\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${md(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
      if (lines.every((l) => /^> ?/.test(l))) return `<blockquote><p>${md(lines.map((l) => l.replace(/^> ?/, '')).join(' '))}</p></blockquote>`;
      return `<p>${md(lines.join(' '))}</p>`;
    })
    .join('\n');
}
