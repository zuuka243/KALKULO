export const WORDS_PER_MINUTE = 200;

export const SOCIAL_LIMITS = [
  { id: 'x', label: 'X (Twitter)', max: 280 },
  { id: 'linkedin', label: 'LinkedIn', max: 3000 },
  { id: 'instagram', label: 'Instagram', max: 2200 },
] as const;

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('fr', { granularity: 'grapheme' }) : null;

/** Découpe en caractères perçus : un emoji composé compte pour un. */
const graphemes = (text: string): string[] => (segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text));

const URL_PATTERN = /https?:\/\/\S+/gi;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;

/** Plages comptées pour 1 par X ; tout le reste (dont le chinois) compte pour 2. */
const isLight = (c: number) => c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247);

/** Longueur selon les règles de X : lien = 23, emoji = 2. */
export function xLength(text: string): number {
  const normalized = text.normalize('NFC');
  const links = normalized.match(URL_PATTERN)?.length ?? 0;
  let total = links * 23;
  for (const g of graphemes(normalized.replace(URL_PATTERN, ''))) {
    if (EMOJI.test(g)) total += 2;
    else for (const ch of g) total += isLight(ch.codePointAt(0)!) ? 1 : 2;
  }
  return total;
}

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingSeconds: number;
  x: number;
}

export function analyzeText(text: string): TextStats {
  // Un signe isolé (« : », « ! ») n'est pas un mot : il faut une lettre ou un chiffre.
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const chars = graphemes(text);
  return {
    words,
    characters: chars.length,
    charactersNoSpaces: chars.filter((c) => c.trim() !== '').length,
    sentences: text.split(/[.!?…]+(?=\s|$)|\n+/).filter((s) => /[\p{L}\p{N}]/u.test(s)).length,
    paragraphs: text.split(/\n+/).filter((p) => p.trim()).length,
    readingSeconds: Math.round((words / WORDS_PER_MINUTE) * 60),
    x: xLength(text),
  };
}

export function formatReadingTime(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}
