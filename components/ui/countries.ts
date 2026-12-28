import type { Currency } from '@/lib/format';

export type Country3 = 'FR' | 'CH' | 'QC';

export const COUNTRY_CODES: Record<Country3, string> = { FR: 'FR', CH: 'CH', QC: 'QC' };
export const COUNTRY_CURRENCY: Record<Country3, Currency> = { FR: 'EUR', CH: 'CHF', QC: 'CAD' };
export const COUNTRY_OPTIONS: { value: Country3; label: string; flag: Country3 }[] = [
  { value: 'FR', label: 'France', flag: 'FR' },
  { value: 'CH', label: 'Suisse', flag: 'CH' },
  { value: 'QC', label: 'Québec', flag: 'QC' },
];
