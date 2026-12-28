import { computeLoan, type Compounding } from './loan.ts';

export type BorrowCountry = 'FR' | 'CH' | 'QC';

/** Règles des prêteurs : HCSF (France), pratique bancaire (Suisse), SCHL (Québec). */
export const BORROW = {
  FR: { ratio: 0.35, maxYears: 25 },
  CH: { ratio: 1 / 3, theoreticalRate: 0.05, upkeep: 0.01, minDeposit: 0.2, firstRank: 2 / 3, amortizationYears: 15 },
  QC: { housingRatio: 0.39, totalRatio: 0.44, stressMargin: 0.02, stressFloor: 0.0525, insuredPriceCap: 1_500_000 },
} as const;

export interface BorrowInput {
  country: BorrowCountry;
  /** Revenu mensuel : net avant impôt en France, brut en Suisse et au Québec. */
  income: number;
  /** Mensualités des autres crédits. */
  debts: number;
  deposit: number;
  years: number;
  annualRate: number;
  /** Assurance emprunteur annuelle, sur le capital initial (France). */
  insuranceRate: number;
  /** Taxes, chauffage et moitié des frais de copropriété, par mois (Québec). */
  housingCosts: number;
  /** Frais d'achat, en part du prix. */
  feeRate: number;
}

export interface BorrowResult {
  loan: number;
  /** Prix maximal du bien, hors frais. */
  price: number;
  fees: number;
  /** Prêt + apport, frais compris. */
  budget: number;
  /** Charge mensuelle retenue par le prêteur pour ce prêt, logement compris (Suisse et Québec). */
  assessedCost: number;
  /** Mensualité estimée au taux saisi. */
  payment: number;
  /** Charges retenues et autres crédits, rapportés au revenu. */
  debtRatio: number;
  maxRatio: number;
  limitedBy: 'income' | 'deposit';
}

const unitPayment = (annualRate: number, years: number, insuranceRate: number, compounding: Compounding) =>
  computeLoan({ principal: 1, annualRate, years, insuranceRate, compounding }).totalMonthly;

/** Mise de fonds minimale au Québec : 5 % jusqu'à 500 000 $, 10 % au-delà, 20 % dès 1,5 M$. */
export function quebecMinDeposit(price: number): number {
  if (price >= BORROW.QC.insuredPriceCap) return price * 0.2;
  return Math.min(price, 500_000) * 0.05 + Math.max(0, price - 500_000) * 0.1;
}

export const stressRate = (annualRate: number) => Math.max(annualRate + BORROW.QC.stressMargin, BORROW.QC.stressFloor);

/** Charge annuelle théorique suisse : intérêts à 5 %, entretien à 1 %, amortissement jusqu'aux deux tiers en 15 ans. */
export function swissTheoreticalCost(price: number, loan: number) {
  const { theoreticalRate, upkeep, firstRank, amortizationYears } = BORROW.CH;
  const interest = loan * theoreticalRate;
  const maintenance = price * upkeep;
  const amortization = Math.max(0, loan - price * firstRank) / amortizationYears;
  return { interest, maintenance, amortization, total: interest + maintenance + amortization };
}

export function computeBorrowing(input: BorrowInput): BorrowResult {
  const { country, income, debts, deposit, years, annualRate, insuranceRate, housingCosts, feeRate } = input;
  const loanFor = (price: number) => Math.max(0, price * (1 + feeRate) - deposit);
  const down = (price: number) => deposit - price * feeRate;

  let assessed: (price: number) => number;
  let budgetLimit: number;
  let depositOk: (price: number) => boolean = () => true;
  let actual: (price: number) => number;

  if (country === 'FR') {
    const unit = unitPayment(annualRate, years, insuranceRate, 'monthly');
    assessed = (p) => loanFor(p) * unit;
    actual = assessed;
    budgetLimit = income * BORROW.FR.ratio - debts;
  } else if (country === 'CH') {
    assessed = (p) => swissTheoreticalCost(p, loanFor(p)).total / 12;
    actual = (p) => (loanFor(p) * annualRate + swissTheoreticalCost(p, loanFor(p)).amortization) / 12;
    budgetLimit = income * BORROW.CH.ratio - debts;
    depositOk = (p) => down(p) >= p * BORROW.CH.minDeposit - 1e-6;
  } else {
    const unit = unitPayment(stressRate(annualRate), years, 0, 'semiannual');
    const realUnit = unitPayment(annualRate, years, 0, 'semiannual');
    assessed = (p) => loanFor(p) * unit + housingCosts;
    actual = (p) => loanFor(p) * realUnit;
    budgetLimit = Math.min(income * BORROW.QC.housingRatio, income * BORROW.QC.totalRatio - debts);
    depositOk = (p) => down(p) >= quebecMinDeposit(p) - 1e-6;
  }

  // Le prix le plus élevé qui respecte les règles. Chaque condition devient plus stricte quand le prix monte.
  const search = (ok: (price: number) => boolean) => {
    let low = 0;
    let high = 1e10;
    for (let i = 0; i < 100; i++) {
      const mid = (low + high) / 2;
      if (ok(mid)) low = mid;
      else high = mid;
    }
    return low < 1 ? 0 : low;
  };
  const byIncome = budgetLimit > 0 ? search((p) => assessed(p) <= budgetLimit) : 0;
  const byDeposit = search(depositOk);
  const price = Math.min(byIncome, byDeposit);
  const loan = loanFor(price);
  const assessedCost = price > 0 ? assessed(price) : 0;
  const maxRatio = country === 'FR' ? BORROW.FR.ratio : country === 'CH' ? BORROW.CH.ratio : BORROW.QC.totalRatio;
  return {
    loan,
    price,
    fees: price * feeRate,
    budget: price * (1 + feeRate),
    assessedCost,
    payment: price > 0 ? actual(price) : 0,
    debtRatio: income > 0 ? (assessedCost + debts) / income : 0,
    maxRatio,
    limitedBy: byDeposit < byIncome ? 'deposit' : 'income',
  };
}
