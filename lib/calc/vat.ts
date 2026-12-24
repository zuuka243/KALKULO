export type VatCountry = 'FR' | 'CH' | 'QC' | 'BE';

export interface VatRate {
  id: string;
  rate: number;
  label: string;
  /** Taxes distinctes à détailler (TPS + TVQ). */
  parts?: { name: string; rate: number }[];
}

export const GST = 0.05;
export const QST = 0.09975;

/** Taux en vigueur en 2026. */
export const VAT_RATES: Record<VatCountry, VatRate[]> = {
  FR: [
    { id: 'fr-20', rate: 0.2, label: 'Normal' },
    { id: 'fr-10', rate: 0.1, label: 'Intermédiaire' },
    { id: 'fr-5.5', rate: 0.055, label: 'Réduit' },
    { id: 'fr-2.1', rate: 0.021, label: 'Particulier' },
  ],
  CH: [
    { id: 'ch-8.1', rate: 0.081, label: 'Normal' },
    { id: 'ch-3.8', rate: 0.038, label: 'Hébergement' },
    { id: 'ch-2.6', rate: 0.026, label: 'Réduit' },
  ],
  QC: [
    {
      id: 'qc-14.975',
      // Les deux taxes portent sur le HT : 5 % + 9,975 % = 14,975 %.
      rate: 0.14975,
      label: 'TPS + TVQ',
      parts: [
        { name: 'TPS', rate: GST },
        { name: 'TVQ', rate: QST },
      ],
    },
  ],
  BE: [
    { id: 'be-21', rate: 0.21, label: 'Normal' },
    { id: 'be-12', rate: 0.12, label: 'Intermédiaire' },
    { id: 'be-6', rate: 0.06, label: 'Réduit' },
  ],
};

export type VatDirection = 'ht-ttc' | 'ttc-ht';

export interface VatResult {
  net: number;
  tax: number;
  gross: number;
  parts: { name: string; rate: number; amount: number }[];
}

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function computeVat(amount: number, vat: VatRate, direction: VatDirection): VatResult {
  const taxParts = vat.parts ?? [{ name: 'TVA', rate: vat.rate }];
  const net = direction === 'ht-ttc' ? cents(amount) : cents(amount / (1 + vat.rate));
  const parts = taxParts.map((p) => ({ ...p, amount: cents(net * p.rate) }));

  if (direction === 'ttc-ht') {
    // Le TTC saisi fait foi : l'éventuel centime d'arrondi va à la dernière taxe.
    const gross = cents(amount);
    const tax = cents(gross - net);
    const last = parts[parts.length - 1]!;
    last.amount = cents(tax - parts.slice(0, -1).reduce((s, p) => s + p.amount, 0));
    return { net, tax, gross, parts };
  }
  const tax = cents(parts.reduce((s, p) => s + p.amount, 0));
  return { net, tax, gross: cents(net + tax), parts };
}
