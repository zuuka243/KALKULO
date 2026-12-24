/** Dates civiles manipulées en UTC : aucun effet des fuseaux ni de l'heure d'été. */
const DAY = 86_400_000;

/** Lit « AAAA-MM-JJ », ou renvoie null si la date n'existe pas. */
export function parseDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso) ? d : null;
}

/** Date locale du visiteur au format « AAAA-MM-JJ ». */
export function toIsoLocal(d: Date): string {
  const p = (n: number, l = 2) => String(n).padStart(l, '0');
  return `${p(d.getFullYear(), 4)}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

/** Ajoute des mois ; le 31 janvier + 1 mois donne le dernier jour de février. */
export function addMonths(d: Date, months: number): Date {
  const first = new Date(d.getTime());
  first.setUTCDate(1);
  first.setUTCMonth(first.getUTCMonth() + months);
  const last = new Date(first.getTime());
  last.setUTCMonth(last.getUTCMonth() + 1);
  last.setUTCDate(0);
  first.setUTCDate(Math.min(d.getUTCDate(), last.getUTCDate()));
  return first;
}

export interface CalendarSpan {
  years: number;
  months: number;
  days: number;
}

/** Écart en années, mois et jours (a ≤ b). */
export function calendarSpan(a: Date, b: Date): CalendarSpan {
  let total = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (addMonths(a, total) > b) total--;
  return { years: Math.floor(total / 12), months: total % 12, days: daysBetween(addMonths(a, total), b) };
}

/** Jours du lundi au vendredi parmi `count` jours consécutifs à partir de `start`. */
export function weekdays(start: Date, count: number): number {
  const weeks = Math.floor(count / 7);
  let n = weeks * 5;
  for (let i = 0; i < count % 7; i++) {
    const day = (start.getUTCDay() + i) % 7;
    if (day !== 0 && day !== 6) n++;
  }
  return n;
}

export interface DateDiff {
  start: Date;
  end: Date;
  days: number;
  workdays: number;
  span: CalendarSpan;
}

/** L'ordre des dates est indifférent. `inclusive` compte aussi le jour de fin. */
export function dateDiff(a: Date, b: Date, inclusive: boolean): DateDiff {
  const [start, end] = a <= b ? [a, b] : [b, a];
  const days = daysBetween(start, end) + (inclusive ? 1 : 0);
  const spanEnd = inclusive ? new Date(end.getTime() + DAY) : end;
  return { start, end, days, workdays: weekdays(start, days), span: calendarSpan(start, spanEnd) };
}

/** Jours avant le prochain anniversaire (0 le jour même). Né un 29 février : 28 les années communes. */
export function daysToBirthday(birth: Date, today: Date): number {
  const age = calendarSpan(birth, today);
  const last = addMonths(birth, age.years * 12);
  if (daysBetween(last, today) === 0) return 0;
  return daysBetween(today, addMonths(birth, (age.years + 1) * 12));
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

export function formatSpan({ years, months, days }: CalendarSpan): string {
  const parts = [years && plural(years, 'an'), months && `${months} mois`, days && plural(days, 'jour')].filter(Boolean) as string[];
  if (!parts.length) return '0 jour';
  return parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} et ${parts[parts.length - 1]}`;
}
