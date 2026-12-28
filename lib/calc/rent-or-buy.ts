import { computeLoan, type Compounding } from './loan.ts';

export interface RentOrBuyInput {
  price: number;
  /** Frais d'achat, en part du prix. */
  feeRate: number;
  deposit: number;
  annualRate: number;
  years: number;
  insuranceRate: number;
  /** Taxe foncière, charges et entretien, par an. */
  ownerCosts: number;
  /** Loyer mensuel actuel. */
  rent: number;
  rentGrowth: number;
  /** Rendement annuel net de l'épargne placée. */
  savingsRate: number;
  /** Évolution annuelle du prix du bien. */
  priceGrowth: number;
  /** Frais de revente, en part du prix. */
  saleFeeRate: number;
  /** Capitalisation du prêt : semestrielle au Québec. */
  compounding?: Compounding;
}

export interface RentOrBuyYear {
  year: number;
  /** Valeur du bien nette de frais de revente et de dette, plus l'épargne éventuelle. */
  owner: number;
  /** Apport et écart de dépense placés. */
  tenant: number;
}

export interface RentOrBuyResult {
  loan: number;
  monthlyPayment: number;
  /** Dépense mensuelle du propriétaire la première année. */
  ownerMonthly: number;
  rows: RentOrBuyYear[];
  /** Première année où l'achat passe devant, null au-delà de l'horizon. */
  breakEven: number | null;
}

export const HORIZON = 30;

/**
 * Les deux ménages dépensent la même somme chaque année : celui dont le logement coûte
 * le moins cher place la différence. On compare ensuite les patrimoines.
 */
export function computeRentOrBuy(o: RentOrBuyInput): RentOrBuyResult {
  const total = o.price * (1 + o.feeRate);
  const loan = Math.max(0, total - o.deposit);
  const credit = computeLoan({ principal: loan, annualRate: o.annualRate, years: o.years, insuranceRate: o.insuranceRate, compounding: o.compounding ?? 'monthly' });
  const rows: RentOrBuyYear[] = [];
  let tenantSavings = o.deposit;
  let ownerSavings = Math.max(0, o.deposit - total);
  let breakEven: number | null = null;
  for (let year = 1; year <= HORIZON; year++) {
    const owning = (year <= credit.schedule.length ? credit.totalMonthly * 12 : 0) + o.ownerCosts;
    const renting = o.rent * 12 * (1 + o.rentGrowth) ** (year - 1);
    tenantSavings = tenantSavings * (1 + o.savingsRate) + Math.max(0, owning - renting);
    ownerSavings = ownerSavings * (1 + o.savingsRate) + Math.max(0, renting - owning);
    const debt = credit.schedule[year - 1]?.balance ?? 0;
    const owner = o.price * (1 + o.priceGrowth) ** year * (1 - o.saleFeeRate) - debt + ownerSavings;
    if (breakEven === null && owner > tenantSavings) breakEven = year;
    rows.push({ year, owner, tenant: tenantSavings });
  }
  return { loan, monthlyPayment: credit.totalMonthly, ownerMonthly: credit.totalMonthly + o.ownerCosts / 12, rows, breakEven };
}
