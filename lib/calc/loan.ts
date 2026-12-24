export type Compounding = 'monthly' | 'semiannual';

export interface LoanInput {
  principal: number;
  /** Taux nominal annuel, hors assurance (0.035 = 3,5 %). */
  annualRate: number;
  years: number;
  /** Taux annuel d'assurance, appliqué au capital initial. */
  insuranceRate: number;
  /**
   * France et Suisse : taux annuel / 12. Canada : capitalisation semestrielle
   * des prêts hypothécaires à taux fixe (Loi sur l'intérêt, art. 6).
   */
  compounding: Compounding;
}

export interface LoanYear {
  year: number;
  principalPaid: number;
  interestPaid: number;
  insurancePaid: number;
  balance: number;
}

export interface LoanResult {
  payment: number;
  monthlyInsurance: number;
  totalMonthly: number;
  totalInterest: number;
  totalInsurance: number;
  /** Intérêts + assurance. */
  totalCost: number;
  totalRepaid: number;
  schedule: LoanYear[];
}

export function monthlyLoanRate(annualRate: number, compounding: Compounding): number {
  return compounding === 'semiannual' ? (1 + annualRate / 2) ** (1 / 6) - 1 : annualRate / 12;
}

export function computeLoan(input: LoanInput): LoanResult {
  const { principal, annualRate, insuranceRate, compounding } = input;
  const months = Math.max(1, Math.round(input.years * 12));
  const i = monthlyLoanRate(annualRate, compounding);
  const payment = i === 0 ? principal / months : (principal * i) / (1 - (1 + i) ** -months);
  const monthlyInsurance = (principal * insuranceRate) / 12;

  const schedule: LoanYear[] = [];
  let balance = principal;
  let totalInterest = 0;
  for (let m = 1; m <= months; m++) {
    const interest = balance * i;
    const capital = m === months ? balance : payment - interest;
    balance -= capital;
    totalInterest += interest;
    const index = Math.ceil(m / 12) - 1;
    const row = (schedule[index] ??= { year: index + 1, principalPaid: 0, interestPaid: 0, insurancePaid: 0, balance: 0 });
    row.principalPaid += capital;
    row.interestPaid += interest;
    row.insurancePaid += monthlyInsurance;
    row.balance = Math.max(0, balance);
  }

  const totalInsurance = monthlyInsurance * months;
  const totalCost = totalInterest + totalInsurance;
  return {
    payment,
    monthlyInsurance,
    totalMonthly: payment + monthlyInsurance,
    totalInterest,
    totalInsurance,
    totalCost,
    totalRepaid: principal + totalCost,
    schedule,
  };
}
