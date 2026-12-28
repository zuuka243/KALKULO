export interface RentalInput {
  price: number;
  /** Frais d'acquisition. */
  fees: number;
  works: number;
  /** Loyer mensuel hors charges. */
  rent: number;
  /** Part de l'année sans locataire (0.04 = 4 %). */
  vacancy: number;
  propertyTax: number;
  /** Charges non récupérables, par an. */
  charges: number;
  /** Assurance propriétaire non occupant, par an. */
  insurance: number;
  /** Gestion et entretien, par an. */
  management: number;
  /** Mensualité du crédit, assurance comprise. */
  loanPayment: number;
}

export interface RentalResult {
  totalCost: number;
  grossRent: number;
  vacancyLoss: number;
  expenses: number;
  /** Revenu annuel après charges, avant crédit et impôt. */
  netIncome: number;
  /** null si le prix est nul. */
  grossYield: number | null;
  netYield: number | null;
  monthlyCashflow: number;
}

export function computeRental(o: RentalInput): RentalResult {
  const totalCost = o.price + o.fees + o.works;
  const grossRent = o.rent * 12;
  const vacancyLoss = grossRent * Math.min(1, o.vacancy);
  const expenses = o.propertyTax + o.charges + o.insurance + o.management;
  const netIncome = grossRent - vacancyLoss - expenses;
  return {
    totalCost,
    grossRent,
    vacancyLoss,
    expenses,
    netIncome,
    grossYield: o.price > 0 ? grossRent / o.price : null,
    netYield: totalCost > 0 ? netIncome / totalCost : null,
    monthlyCashflow: netIncome / 12 - o.loanPayment,
  };
}
