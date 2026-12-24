/** Lecture et écriture des simulations dans l'adresse de la page. Fonctions pures, sans React. */
export type UrlValues = Record<string, string>;
export type UrlReader = (key: string) => string | null;

/** { prix: '1200', nom: '' } → « prix=1200 ». Une valeur vide est omise. */
export function buildQuery(values: UrlValues): string {
  return new URLSearchParams(Object.entries(values).filter(([, v]) => v !== '')).toString();
}

/** Cherche un paramètre après « ? », puis après « # » (outils confidentiels). */
export function urlReader(search: string, hash: string): UrlReader {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return (key) => query.get(key) ?? fragment.get(key);
}

/** Nombre positif écrit simplement (1200 ou 3.5), sinon null : un lien modifié ne casse pas l'outil. */
export function parseUrlNumber(raw: string): number | null {
  return /^\d{1,13}([.,]\d{1,6})?$/.test(raw) ? Number(raw.replace(',', '.')) : null;
}

/** Remplace les paramètres de l'outil et garde ceux qu'il ne connaît pas (utm_source…). */
export function nextUrl(o: {
  path: string; search: string; hash: string; keys: string[]; query: string; confidential: boolean;
}): string {
  const search = new URLSearchParams(o.search);
  const fragment = new URLSearchParams(o.hash.replace(/^#/, ''));
  const ownsHash = o.keys.some((k) => fragment.has(k));
  for (const k of o.keys) search.delete(k);
  if (!o.confidential) new URLSearchParams(o.query).forEach((v, k) => search.set(k, v));
  const q = search.toString();
  const hash = o.confidential ? (o.query ? `#${o.query}` : '') : ownsHash ? '' : o.hash;
  return `${o.path}${q ? `?${q}` : ''}${hash}`;
}
