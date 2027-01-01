import { progressiveTax, type Bracket } from './salary.ts';

/** Impôt sur le revenu en France : barème 2027, pour les revenus de 2026 et une part. Source : service-public.gouv.fr, fiche F1419. */
export const FR_TAX: Bracket[] = [
  { upTo: 11_855, rate: 0 },
  { upTo: 30_230, rate: 0.11 },
  { upTo: 86_438, rate: 0.3 },
  { upTo: 185_919, rate: 0.41 },
  { upTo: Infinity, rate: 0.45 },
];

/** Avantage maximal par demi-part pour enfant à charge, couple soumis à imposition commune. */
export const FR_HALF_SHARE_CAP = 1_847;

export const frenchTaxOneShare = (taxable: number) => progressiveTax(taxable, FR_TAX);
