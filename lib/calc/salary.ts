/**
 * Barèmes 2027. Toutes les constantes sont regroupées ici : les textes et les
 * tableaux des pages les lisent directement, une mise à jour suffit donc ici.
 */
export interface Line {
  label: string;
  amount: number;
  /** Taux affiché, si la ligne est proportionnelle. */
  rate?: number;
}

/* ------------------------------- France -------------------------------- */

export type FrStatus = 'non-cadre' | 'cadre' | 'public';

/** Net avant impôt / brut, ratios moyens. */
export const FR_NET_RATIO: Record<FrStatus, number> = { 'non-cadre': 0.775, cadre: 0.75, public: 0.85 };
export const FR_MAX_WITHHOLDING = 0.25;

export interface FranceResult {
  gross: number;
  contributions: number;
  netBeforeTax: number;
  incomeTax: number;
  netAfterTax: number;
}

export function computeFrance(grossAnnual: number, status: FrStatus, withholdingRate: number): FranceResult {
  const netBeforeTax = grossAnnual * FR_NET_RATIO[status];
  const incomeTax = netBeforeTax * Math.min(Math.max(withholdingRate, 0), FR_MAX_WITHHOLDING);
  return {
    gross: grossAnnual,
    contributions: grossAnnual - netBeforeTax,
    netBeforeTax,
    incomeTax,
    netAfterTax: netBeforeTax - incomeTax,
  };
}

/* ------------------------------- Suisse -------------------------------- */

export type ChAge = 'under25' | '25-34' | '35-44' | '45-54' | '55-65';

export const CH = {
  avsAiApg: 0.053,
  ac: 0.011,
  /** Prime moyenne : elle varie selon l'assureur et la branche. */
  aanp: 0.012,
  /** Plafond du gain assuré AC et LAA. */
  insuredCeiling: 148_200,
  lppThreshold: 23_040,
  lppCoordination: 26_880,
  lppMinCoordinated: 3_840,
  /** Salaire annuel maximal pris en compte par la LPP obligatoire. */
  lppUpperLimit: 92_160,
  /** Part employé : moitié de la bonification de vieillesse légale. */
  lppRates: { under25: 0, '25-34': 0.035, '35-44': 0.05, '45-54': 0.075, '55-65': 0.09 } satisfies Record<ChAge, number>,
} as const;

export interface SwissResult {
  gross: number;
  lines: Line[];
  coordinatedSalary: number;
  contributions: number;
  net: number;
}

/** @param extended true = caisse surobligatoire, sans plafond de salaire assuré. */
export function computeSwiss(gross: number, age: ChAge, extended = false): SwissResult {
  const capped = Math.min(gross, CH.insuredCeiling);
  const lppSalary = extended ? gross : Math.min(gross, CH.lppUpperLimit);
  const coordinatedSalary =
    gross >= CH.lppThreshold ? Math.max(lppSalary - CH.lppCoordination, CH.lppMinCoordinated) : 0;

  const lines: Line[] = [
    { label: 'AVS / AI / APG', rate: CH.avsAiApg, amount: gross * CH.avsAiApg },
    { label: 'Assurance-chômage (AC)', rate: CH.ac, amount: capped * CH.ac },
    { label: 'Accidents non professionnels (AANP)', rate: CH.aanp, amount: capped * CH.aanp },
    { label: 'Prévoyance professionnelle (LPP)', rate: CH.lppRates[age], amount: coordinatedSalary * CH.lppRates[age] },
  ];
  const contributions = lines.reduce((s, l) => s + l.amount, 0);
  return { gross, lines, coordinatedSalary, contributions, net: gross - contributions };
}

/* ------------------------------- Québec -------------------------------- */

export type Bracket = { upTo: number; rate: number };

export const QC = {
  rrq: {
    exemption: 3_500,
    /** Régime de base 5,3 % + supplémentaire 1 % = 6,3 %. */
    baseRate: 0.053,
    enhancedRate: 0.01,
    ceiling: 76_700,
    /** Seconde cotisation supplémentaire, entre les deux plafonds. */
    secondRate: 0.04,
    secondCeiling: 87_400,
  },
  ei: { rate: 0.0129, ceiling: 70_800 },
  qpip: { rate: 0.0043, ceiling: 106_000 },
  federal: {
    brackets: [
      { upTo: 60_044, rate: 0.14 },
      { upTo: 120_088, rate: 0.205 },
      { upTo: 186_157, rate: 0.26 },
      { upTo: 265_203, rate: 0.29 },
      { upTo: Infinity, rate: 0.33 },
    ] as Bracket[],
    basicMax: 16_879,
    basicMin: 15_214,
    employmentAmount: 1_540,
    /** Abattement du Québec remboursable. */
    abatement: 0.165,
  },
  provincial: {
    brackets: [
      { upTo: 56_055, rate: 0.14 },
      { upTo: 112_105, rate: 0.19 },
      { upTo: 136_410, rate: 0.24 },
      { upTo: Infinity, rate: 0.2575 },
    ] as Bracket[],
    basic: 19_549,
    workerDeductionRate: 0.06,
    workerDeductionMax: 1_495,
  },
  payPeriods: 26,
} as const;

export function progressiveTax(income: number, brackets: readonly Bracket[]): number {
  let tax = 0;
  let floor = 0;
  for (const { upTo, rate } of brackets) {
    if (income <= floor) break;
    tax += (Math.min(income, upTo) - floor) * rate;
    floor = upTo;
  }
  return tax;
}

export interface QuebecResult {
  gross: number;
  lines: Line[];
  contributions: number;
  federalTax: number;
  provincialTax: number;
  totalDeductions: number;
  netAnnual: number;
  netBiweekly: number;
}

/** Salarié célibataire, sans personne à charge ni autre déduction. */
export function computeQuebec(gross: number): QuebecResult {
  const { rrq, ei, qpip, federal, provincial } = QC;

  const pensionable = Math.max(0, Math.min(gross, rrq.ceiling) - rrq.exemption);
  const rrqBase = pensionable * rrq.baseRate;
  const rrqEnhanced =
    pensionable * rrq.enhancedRate + Math.max(0, Math.min(gross, rrq.secondCeiling) - rrq.ceiling) * rrq.secondRate;
  const eiAmount = Math.min(gross, ei.ceiling) * ei.rate;
  const qpipAmount = Math.min(gross, qpip.ceiling) * qpip.rate;

  // Fédéral : la part supplémentaire du RRQ se déduit, le reste ouvre un crédit au taux du 1er palier.
  const fedTaxable = Math.max(0, gross - rrqEnhanced);
  const [, , third, fourth] = federal.brackets as [Bracket, Bracket, Bracket, Bracket];
  const phaseOut = Math.min(1, Math.max(0, (fedTaxable - third.upTo) / (fourth.upTo - third.upTo)));
  const basic = federal.basicMax - (federal.basicMax - federal.basicMin) * phaseOut;
  const fedCredits =
    (basic + Math.min(gross, federal.employmentAmount) + rrqBase + eiAmount + qpipAmount) * federal.brackets[0]!.rate;
  const federalTax =
    Math.max(0, progressiveTax(fedTaxable, federal.brackets) - fedCredits) * (1 - federal.abatement);

  // Québec : les cotisations de base sont déjà intégrées au montant personnel.
  const workerDeduction = Math.min(gross * provincial.workerDeductionRate, provincial.workerDeductionMax);
  const provTaxable = Math.max(0, gross - rrqEnhanced - workerDeduction);
  const provincialTax = Math.max(
    0,
    progressiveTax(provTaxable, provincial.brackets) - provincial.basic * provincial.brackets[0]!.rate,
  );

  const lines: Line[] = [
    { label: 'Régime de rentes (RRQ)', amount: rrqBase + rrqEnhanced },
    { label: 'Assurance-emploi (AE)', rate: ei.rate, amount: eiAmount },
    { label: 'Assurance parentale (RQAP)', rate: qpip.rate, amount: qpipAmount },
  ];
  const contributions = lines.reduce((s, l) => s + l.amount, 0);
  const totalDeductions = contributions + federalTax + provincialTax;
  const netAnnual = gross - totalDeductions;
  return {
    gross,
    lines,
    contributions,
    federalTax,
    provincialTax,
    totalDeductions,
    netAnnual,
    netBiweekly: netAnnual / QC.payPeriods,
  };
}
