export interface CompoundInput {
  initial: number;
  /** Versement en fin de mois. */
  monthly: number;
  /** Rendement annuel effectif (0.05 = 5 %). */
  annualRate: number;
  years: number;
}

export interface CompoundYear {
  year: number;
  contributed: number;
  interest: number;
  total: number;
}

/** Taux mensuel équivalent : 12 mois capitalisés redonnent exactement le taux annuel. */
export const monthlyEquivalentRate = (annualRate: number) => (1 + annualRate) ** (1 / 12) - 1;

export function computeCompound({ initial, monthly, annualRate, years }: CompoundInput): CompoundYear[] {
  const i = monthlyEquivalentRate(annualRate);
  const rows: CompoundYear[] = [];
  let total = initial;
  for (let year = 1; year <= years; year++) {
    for (let m = 0; m < 12; m++) total = total * (1 + i) + monthly;
    const contributed = initial + monthly * 12 * year;
    rows.push({ year, contributed, interest: total - contributed, total });
  }
  return rows;
}

/** Règle des 4 % : capital = 25 fois les dépenses annuelles. */
export const SAFE_WITHDRAWAL_RATE = 0.04;
export const fireTarget = (monthlyExpenses: number) => (monthlyExpenses * 12) / SAFE_WITHDRAWAL_RATE;

/** Mois nécessaires pour atteindre l'objectif, ou null au-delà de 100 ans. */
export function monthsToTarget(target: number, { initial, monthly, annualRate }: Omit<CompoundInput, 'years'>): number | null {
  const i = monthlyEquivalentRate(annualRate);
  let total = initial;
  for (let m = 0; m <= 1200; m++) {
    if (total >= target) return m;
    total = total * (1 + i) + monthly;
  }
  return null;
}
