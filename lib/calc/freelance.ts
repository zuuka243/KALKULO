import { CH, QC, computeSwiss } from './salary.ts';

export type FreelanceStatus = 'fr-micro' | 'fr-eurl' | 'fr-sasu' | 'ch-raison' | 'ch-sarl' | 'qc-autonome' | 'qc-inc';
export type MicroActivity = 'liberal' | 'services' | 'vente';

/** Micro-entreprise 2026 : cotisations sur le chiffre d'affaires, plafond du régime et seuil de franchise de TVA. */
export const MICRO: Record<MicroActivity, { rate: number; ceiling: number; vatThreshold: number }> = {
  liberal: { rate: 0.256, ceiling: 83_600, vatThreshold: 37_500 },
  services: { rate: 0.212, ceiling: 83_600, vatThreshold: 37_500 },
  vente: { rate: 0.123, ceiling: 203_100, vatThreshold: 85_000 },
};

/** Ordres de grandeur : cotisations rapportées au revenu net versé, tout le bénéfice étant versé en rémunération. */
export const FR_COMPANY = { 'fr-eurl': 0.45, 'fr-sasu': 0.8 } as const;

/** AVS/AI/APG des indépendants, 2026. */
export const CH_SELF = { rate: 0.1, minRate: 0.05371, from: 10_100, fullFrom: 60_500, minimum: 530, familyFund: 0.0225, vatThreshold: 100_000 } as const;

/** Cotisations des travailleurs autonomes et des employeurs, Québec 2026. */
export const QC_SELF = { qpip: 0.00764, employerQpip: 0.00602, healthFund: 0.0165, taxThreshold: 30_000 } as const;

export function swissSelfContribution(income: number): number {
  const { rate, minRate, from, fullFrom, minimum } = CH_SELF;
  if (income <= 0) return 0;
  if (income < from) return minimum;
  if (income >= fullFrom) return income * rate;
  // Le barème officiel progresse par paliers : interpolation entre ses deux extrémités.
  return Math.max(minimum, income * (minRate + ((rate - minRate) * (income - from)) / (fullFrom - from)));
}

function quebecPension(income: number, factor: number): number {
  const { rrq } = QC;
  const first = Math.max(0, Math.min(income, rrq.ceiling) - rrq.exemption) * (rrq.baseRate + rrq.enhancedRate);
  const second = Math.max(0, Math.min(income, rrq.secondCeiling) - rrq.ceiling) * rrq.secondRate;
  return (first + second) * factor;
}

/** Plus grand x tel que cost(x) ≤ budget, `cost` étant croissante. */
function solve(cost: (x: number) => number, budget: number): number {
  if (budget <= 0) return 0;
  let low = 0;
  let high = budget;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (cost(mid) <= budget) low = mid;
    else high = mid;
  }
  return low;
}

const swissEmployerCost = (salary: number) => {
  const capped = Math.min(salary, CH.insuredCeiling);
  const lpp = computeSwiss(salary, '35-44').lines.at(-1)!.amount;
  return salary * (1 + CH.avsAiApg) + capped * (CH.ac + CH_SELF.familyFund) + lpp;
};

const quebecEmployerCost = (salary: number) =>
  salary * (1 + QC_SELF.healthFund) + quebecPension(salary, 1) + Math.min(salary, QC.qpip.ceiling) * QC_SELF.employerQpip;

export interface FreelanceResult {
  revenue: number;
  expenses: number;
  contributions: number;
  /** Revenu net annuel, avant impôt sur le revenu. Négatif si les frais dépassent les recettes. */
  net: number;
}

export function freelanceNet(status: FreelanceStatus, revenue: number, expenses: number, activity: MicroActivity = 'liberal'): FreelanceResult {
  const profit = revenue - expenses;
  const done = (net: number) => ({ revenue, expenses, net, contributions: profit - net });
  if (status === 'fr-micro') return done(revenue * (1 - MICRO[activity].rate) - expenses);
  if (profit <= 0) return done(profit);
  switch (status) {
    case 'fr-eurl':
    case 'fr-sasu':
      return done(profit / (1 + FR_COMPANY[status]));
    case 'ch-raison':
      return done(profit - swissSelfContribution(profit));
    case 'ch-sarl':
      return done(computeSwiss(solve(swissEmployerCost, profit), '35-44').net);
    case 'qc-autonome':
      return done(profit - quebecPension(profit, 2) - Math.min(profit, QC.qpip.ceiling) * QC_SELF.qpip);
    case 'qc-inc': {
      // Plus de 40 % des actions avec droit de vote : pas d'assurance-emploi.
      const salary = solve(quebecEmployerCost, profit);
      return done(salary - quebecPension(salary, 1) - Math.min(salary, QC.qpip.ceiling) * QC.qpip.rate);
    }
  }
}

/** Chiffre d'affaires minimal pour atteindre un revenu net annuel. */
export function revenueForNet(status: FreelanceStatus, targetNet: number, expenses: number, activity: MicroActivity = 'liberal'): number {
  let low = 0;
  let high = (targetNet + expenses) * 4 + 10_000;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (freelanceNet(status, mid, expenses, activity).net < targetNet) low = mid;
    else high = mid;
  }
  return high;
}
