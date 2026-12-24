/**
 * Formatage déterministe, sans Intl : Node et les navigateurs n'utilisent pas
 * toujours la même espace insécable, ce qui casserait l'hydratation React.
 */
export type Currency = 'EUR' | 'CHF' | 'CAD';

export const CURRENCY_LABEL: Record<Currency, string> = { EUR: '€', CHF: 'CHF', CAD: '$ CAD' };

const NBSP = '\u00a0';

export function formatNumber(value: number, decimals = 0, swiss = false): string {
  if (!Number.isFinite(value)) return '—';
  const [int = '0', dec] = Math.abs(value).toFixed(decimals).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, swiss ? "'" : NBSP);
  const body = dec ? `${grouped}${swiss ? '.' : ','}${dec}` : grouped;
  return value < 0 && /[1-9]/.test(body) ? `-${body}` : body;
}

export function formatMoney(value: number, currency: Currency, decimals = 2): string {
  const n = formatNumber(value, decimals, currency === 'CHF');
  return currency === 'CHF' ? `CHF${NBSP}${n}` : `${n}${NBSP}${CURRENCY_LABEL[currency]}`;
}

/** 0.053 → « 5,3 % ». Les zéros superflus sont retirés. */
export function formatPercent(ratio: number, maxDecimals = 3): string {
  const s = (ratio * 100).toFixed(maxDecimals);
  return `${s.includes('.') ? s.replace(/\.?0+$/, '') : s}`.replace('.', ',') + `${NBSP}%`;
}

/**
 * Lit une saisie libre : « 1 234,56 », « 1'234.56 », « 1.234,56 ».
 * Renvoie 0 pour un champ vide ou illisible, jamais de nombre négatif.
 */
export function parseAmount(input: string): number {
  let s = input.replace(/[^\d.,]/g, '');
  const decimalAt = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  if (decimalAt >= 0) {
    s = `${s.slice(0, decimalAt).replace(/[.,]/g, '')}.${s.slice(decimalAt + 1)}`;
  }
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.min(n, 1e12) : 0;
}
