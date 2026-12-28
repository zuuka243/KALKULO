'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatHours, hourlyIncome, lifeCost } from '@/lib/calc/lifetime';
import { computeFrance, computeQuebec, computeSwiss } from '@/lib/calc/salary';
import { CURRENCY_LABEL, formatMoney } from '@/lib/format';
import { COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from './ui/countries';
import { FieldGrid, NumberField, Segmented, useNumber } from './ui/fields';

type Mode = 'net' | 'time';

/** Durée hebdomadaire habituelle à temps plein. */
const WEEKLY_HOURS: Record<Country3, number> = { FR: 35, CH: 42, QC: 40 };
const GROSS: Record<Country3, string> = { FR: '3 000', CH: '7 000', QC: '5 400' };
const NET: Record<Country3, string> = { FR: '2 000', CH: '5 500', QC: '4 000' };

const netMonthly = (country: Country3, gross: number) =>
  country === 'FR' ? computeFrance(gross * 12, 'non-cadre', 0).netBeforeTax / 12 : country === 'CH' ? computeSwiss(gross * 12, '35-44').net / 12 : computeQuebec(gross * 12).netAnnual / 12;

export function HeroSimulator() {
  const [mode, setMode] = useState<Mode>('net');
  const [country, setCountry] = useState<Country3>('FR');
  const gross = useNumber(GROSS.FR, 1e6);
  const income = useNumber(NET.FR, 1e6);
  const price = useNumber('1 200', 1e7);

  const change = (next: Country3) => {
    setCountry(next);
    gross.setText(GROSS[next]);
    income.setText(NET[next]);
  };
  const currency = COUNTRY_CURRENCY[country];
  const unit = CURRENCY_LABEL[currency];
  const hours = WEEKLY_HOURS[country];
  const net = netMonthly(country, gross.value);
  const cost = lifeCost(price.value, income.value, 'month', hours);

  const result =
    mode === 'net'
      ? {
          title: country === 'QC' ? 'Net après impôts, par mois' : 'Net avant impôt, par mois',
          value: gross.value > 0 ? formatMoney(net, currency, 0) : '—',
          note: gross.value > 0 ? `Soit ${formatMoney(hourlyIncome(net, 'month', hours), currency)} net de l'heure à ${hours} h par semaine.` : 'Indiquez un salaire brut.',
          href: `/finance/salaire-brut-net/#region=${country}&salaire=${country === 'QC' ? gross.value * 12 : gross.value}${country === 'QC' ? '' : '&periode=mois'}`,
          link: 'Voir le détail des cotisations',
        }
      : {
          title: 'Cet achat vous coûte',
          value: cost ? `${formatHours(cost.hours)} de travail` : '—',
          note: cost ? `Une heure de votre temps vaut ${formatMoney(cost.hourly, currency)} net.` : 'Indiquez un revenu net.',
          href: `/lifestyle/cout-en-heures-de-vie/#prix=${price.value}&salaire=${income.value}&periode=mois&heures=${hours}&region=${country}`,
          link: 'Affiner ce calcul',
        };

  return (
    <section aria-label="Simulateur rapide" className="overflow-hidden rounded-2xl border border-line bg-white text-left shadow-lift">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-5 p-4 sm:p-6">
        <Segmented label="Calcul rapide" hideLabel value={mode} onChange={setMode} options={[{ value: 'net', label: 'Mon salaire net' }, { value: 'time', label: 'La valeur de mon temps' }]} />
        <Segmented label="Pays" hideLabel value={country} onChange={change} options={COUNTRY_OPTIONS} />
        {mode === 'net' ? (
          <NumberField label="Salaire brut par mois" state={gross} unit={unit} slider={{ min: 1000, max: 15_000, step: 100 }} />
        ) : (
          <FieldGrid>
            <NumberField label="Prix de l'achat" state={price} unit={unit} />
            <NumberField label="Revenu net par mois" state={income} unit={unit} />
          </FieldGrid>
        )}
      </form>
      <div className="bg-navy p-5 text-white sm:px-6">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-sm font-medium text-slate-300">{result.title}</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight break-words">{result.value}</p>
          <p className="mt-2 text-sm leading-6 text-slate-300">{result.note}</p>
        </div>
        <Link href={result.href} prefetch={false} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-action hover:underline">
          {result.link} <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
