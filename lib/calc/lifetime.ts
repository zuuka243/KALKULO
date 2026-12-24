export type IncomePeriod = 'hour' | 'month' | 'year';

export const WEEKS_PER_YEAR = 52;
export const DAYS_PER_WEEK = 5;

export interface LifeCost {
  hourly: number;
  hours: number;
  /** Journées de travail, sur une semaine de 5 jours. */
  days: number;
  /** Part d'un revenu net mensuel. */
  monthShare: number;
}

export function hourlyIncome(income: number, period: IncomePeriod, weeklyHours: number): number {
  if (period === 'hour') return income;
  const yearly = period === 'month' ? income * 12 : income;
  return weeklyHours > 0 ? yearly / (WEEKS_PER_YEAR * weeklyHours) : 0;
}

/** null si le revenu ou le temps de travail est nul. */
export function lifeCost(price: number, income: number, period: IncomePeriod, weeklyHours: number): LifeCost | null {
  const hourly = hourlyIncome(income, period, weeklyHours);
  if (hourly <= 0 || weeklyHours <= 0) return null;
  const hours = price / hourly;
  return {
    hourly,
    hours,
    days: hours / (weeklyHours / DAYS_PER_WEEK),
    monthShare: price / ((hourly * WEEKS_PER_YEAR * weeklyHours) / 12),
  };
}

/** 1.5 → « 1 h 30 ». */
export function formatHours(hours: number): string {
  const minutes = Math.round(hours * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}\u00a0min`;
  const grouped = String(h).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return m && h < 100 ? `${grouped}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${grouped}\u00a0h`;
}
