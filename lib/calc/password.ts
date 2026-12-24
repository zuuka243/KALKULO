/** Attaque hors ligne sur un hachage rapide : 10 milliards d'essais par seconde. */
export const GUESSES_PER_SECOND = 1e10;

const COMMON = [
  'motdepasse', 'password', 'passwort', 'qwertyuiop', 'azertyuiop', 'iloveyou', 'superman', 'princess', 'princesse', 'football',
  'baseball', 'sunshine', 'starwars', 'whatever', 'trustno', 'welcome', 'bienvenue', 'bonjour', 'jetaime', 'doudou', 'loulou',
  'chouchou', 'marseille', 'montreal', 'quebec', 'geneve', 'lausanne', 'suisse', 'france', 'canada', 'soleil', 'chocolat',
  'nicolas', 'camille', 'thomas', 'julien', 'marie', 'alexandre', 'michel', 'letmein', 'monkey', 'dragon', 'shadow', 'master',
  'secret', 'admin', 'login', 'qwerty', 'azerty', 'qwertz', 'google', 'facebook', 'pokemon', 'naruto', 'batman', 'hockey',
  'soccer', 'summer', 'winter', 'hello', 'amour', 'chien', 'maison', 'liberte', 'famille', 'kalkulo', 'test', 'love', 'pass',
].sort((a, b) => b.length - a.length);

const ROWS = ['azertyuiopqsdfghjklmwxcvbn', 'qwertyuiopasdfghjklzxcvbnm', 'abcdefghijklmnopqrstuvwxyz', '01234567890'];
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', $: 's', '7': 't' };

export const poolSize = (pw: string) =>
  (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) +
  (/[!-/:-@[-`{-~ ]/.test(pw) ? 33 : 0) + (/[^ -~]/.test(pw) ? 100 : 0);

const inRow = (s: string) => ROWS.some((r) => r.includes(s) || [...r].reverse().join('').includes(s));

export type Weakness = 'short' | 'common' | 'repeat' | 'sequence' | 'year' | 'single-class';

export interface PasswordReport {
  bits: number;
  seconds: number;
  weaknesses: Weakness[];
}

/**
 * Entropie estimée. Les motifs prévisibles (mots courants, suites, années,
 * répétitions) valent beaucoup moins que des caractères tirés au hasard.
 */
export function analyzePassword(pw: string): PasswordReport {
  if (!pw) return { bits: 0, seconds: 0, weaknesses: [] };
  const lower = pw.toLowerCase();
  const plain = [...lower].map((c) => LEET[c] ?? c).join('').padEnd(lower.length);
  const perChar = Math.log2(Math.max(poolSize(pw), 2));
  const found = new Set<Weakness>();
  let bits = 0;
  let i = 0;

  while (i < lower.length) {
    const word = COMMON.find((w) => lower.startsWith(w, i) || plain.startsWith(w, i));
    if (word) {
      const raw = pw.slice(i, i + word.length);
      bits += 10 + (raw !== raw.toLowerCase() ? 2 : 0) + (raw.toLowerCase() !== word ? 1 : 0);
      found.add('common');
      i += word.length;
      continue;
    }
    if (/^(19|20)\d\d/.test(lower.slice(i))) {
      bits += 7;
      found.add('year');
      i += 4;
      continue;
    }
    let run = 1;
    while (lower[i + run] === lower[i]) run++;
    let seq = 1;
    while (i + seq < lower.length && inRow(lower.slice(i, i + seq + 1))) seq++;
    const length = Math.max(run, seq);
    if (length >= 3) {
      bits += perChar + Math.log2(length);
      found.add(run >= seq ? 'repeat' : 'sequence');
      i += length;
    } else {
      bits += perChar;
      i++;
    }
  }

  if (pw.length < 12) found.add('short');
  if ([/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter((r) => r.test(pw)).length === 1 && pw.length < 20) found.add('single-class');
  return { bits, seconds: 2 ** (bits - 1) / GUESSES_PER_SECOND, weaknesses: [...found] };
}

export const LEVELS = [
  { max: 40, label: 'Très faible' },
  { max: 60, label: 'Faible' },
  { max: 75, label: 'Correct' },
  { max: 100, label: 'Fort' },
  { max: Infinity, label: 'Très fort' },
] as const;

export const levelIndex = (bits: number) => LEVELS.findIndex((l) => bits < l.max);

export function formatCrackTime(seconds: number): string {
  if (seconds < 1) return "moins d'une seconde";
  const units: [number, string, string][] = [
    [31_557_600, 'an', 'ans'], [2_629_800, 'mois', 'mois'], [86_400, 'jour', 'jours'],
    [3600, 'heure', 'heures'], [60, 'minute', 'minutes'], [1, 'seconde', 'secondes'],
  ];
  const years = seconds / 31_557_600;
  if (years >= 1e9) return "plus d'un milliard d'années";
  if (years >= 1e6) return `${Math.round(years / 1e6)} million${Math.round(years / 1e6) > 1 ? 's' : ''} d'années`;
  const [size, one, many] = units.find(([s]) => seconds >= s)!;
  const n = Math.round(seconds / size);
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0${n > 1 ? many : one}`;
}

export interface GeneratorOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  /** Retire I, l, 1, O, 0, o. */
  readable: boolean;
}

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!#$%&*+-=?@_',
} as const;

export function charsets(o: GeneratorOptions): string[] {
  return (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => o[k])
    .map((k) => (o.readable ? SETS[k].replace(/[Il1O0o]/g, '') : SETS[k]));
}

/** Entier uniforme dans [0, max[ : le rejet évite le biais du modulo. */
function randomInt(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0]! >= limit);
  return buffer[0]! % max;
}

export function generatePassword(o: GeneratorOptions): string {
  const sets = charsets(o);
  if (!sets.length) return '';
  const all = sets.join('');
  const length = Math.max(o.length, sets.length);
  // On retire jusqu'à ce que chaque type choisi soit présent, sans position prévisible.
  for (;;) {
    const pw = Array.from({ length }, () => all[randomInt(all.length)]!).join('');
    if (sets.every((s) => [...pw].some((c) => s.includes(c)))) return pw;
  }
}
