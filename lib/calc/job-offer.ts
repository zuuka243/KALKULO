import { QC, computeFrance, computeQuebec, computeSwiss, progressiveTax, type Bracket } from './salary.ts';
import { swissTaxRate, type Canton } from './swiss-tax.ts';

export type OfferCountry = 'FR' | 'CH' | 'QC';
/** Personne seule, ou couple marié (ou pacsé) avec un seul revenu et 0 à 3 enfants. */
export type Family = 'single' | 'couple' | 'couple1' | 'couple2' | 'couple3';

const FAMILY_ROW: Record<Family, number> = { single: 0, couple: 1, couple1: 2, couple2: 3, couple3: 4 };
const FR_PARTS: Record<Family, number> = { single: 1, couple: 2, couple1: 2.5, couple2: 3, couple3: 4 };

/** Barème 2027 de l'impôt sur le revenu (revenus de 2026), loi de finances pour 2027. */
export const FR_TAX = {
  brackets: [
    { upTo: 11_855, rate: 0 },
    { upTo: 30_230, rate: 0.11 },
    { upTo: 86_438, rate: 0.3 },
    { upTo: 185_919, rate: 0.41 },
    { upTo: Infinity, rate: 0.45 },
  ] as Bracket[],
  allowance: 0.1,
  halfPartCap: 1_847,
  discount: { single: 915, couple: 1_513, rate: 0.4525 },
} as const;

/** Primes moyennes d'assurance maladie de base 2027, par mois (OFSP). */
export const LAMAL = { adult: 487.6, child: 128.1 } as const;

/** Parités de pouvoir d'achat 2025, consommation des ménages (Banque mondiale). Le Québec utilise la valeur du Canada. */
export const PPP: Record<OfferCountry, number> = { FR: 0.7325, CH: 1.0655, QC: 1.2605 };

export function frenchIncomeTax(netIncome: number, family: Family): number {
  const { brackets, allowance, halfPartCap, discount } = FR_TAX;
  const taxable = netIncome * (1 - allowance);
  const parts = FR_PARTS[family];
  const base = family === 'single' ? 1 : 2;
  const withParts = parts * progressiveTax(taxable / parts, brackets);
  const floor = base * progressiveTax(taxable / base, brackets) - (parts - base) * 2 * halfPartCap;
  const tax = Math.max(withParts, floor, 0);
  const relief = Math.max(0, (base === 1 ? discount.single : discount.couple) - tax * discount.rate);
  return Math.max(0, tax - relief);
}

export interface OfferInput {
  country: OfferCountry;
  gross: number;
  family: Family;
  canton: Canton;
  /** Statut cadre, pour la France. */
  executive: boolean;
}

export interface OfferResult {
  gross: number;
  contributions: number;
  tax: number;
  /** Primes LAMal, payées à part en Suisse. */
  health: number;
  /** Revenu annuel disponible, en monnaie locale. */
  net: number;
  /** Même pouvoir d'achat, exprimé en euros aux prix français. */
  realNet: number;
}

export function computeOffer({ country, gross, family, canton, executive }: OfferInput): OfferResult {
  let contributions: number;
  let tax: number;
  let health = 0;
  if (country === 'FR') {
    const r = computeFrance(gross, executive ? 'cadre' : 'non-cadre', 0);
    contributions = r.contributions;
    tax = frenchIncomeTax(r.netBeforeTax, family);
  } else if (country === 'CH') {
    const row = FAMILY_ROW[family];
    contributions = computeSwiss(gross, '35-44').contributions;
    tax = gross * swissTaxRate(canton, row, gross);
    health = gross > 0 ? 12 * ((row > 0 ? 2 : 1) * LAMAL.adult + Math.max(0, row - 1) * LAMAL.child) : 0;
  } else {
    const r = computeQuebec(gross);
    contributions = r.contributions;
    let { federalTax, provincialTax } = r;
    if (family !== 'single') {
      // Conjoint sans revenu : montant fédéral pour époux et transfert des crédits du Québec.
      const { federal, provincial } = QC;
      federalTax = Math.max(0, federalTax - federal.basicMax * federal.brackets[0]!.rate * (1 - federal.abatement));
      provincialTax = Math.max(0, provincialTax - provincial.basic * provincial.brackets[0]!.rate);
    }
    tax = federalTax + provincialTax;
  }
  const net = gross - contributions - tax - health;
  return { gross, contributions, tax, health, net, realNet: (net / PPP[country]) * PPP.FR };
}
