'use client';

import { useMemo, useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { ResultPanel } from '../ui/ResultPanel';
import { choiceParam, numberParam, useUrlState } from '../ui/useUrlState';
import { GrowthChart } from './GrowthChart';
import { computeCompound, fireTarget, monthsToTarget } from '@/lib/calc/compound';
import { CURRENCY_LABEL, formatMoney, formatPercent, type Currency } from '@/lib/format';

const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: 'EUR', label: '€' },
  { value: 'CHF', label: 'CHF' },
  { value: 'CAD', label: '$ CAD' },
];

function formatDuration(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [y && `${y} an${y > 1 ? 's' : ''}`, m && `${m} mois`].filter(Boolean);
  return parts.join(' et ') || 'déjà atteint';
}

export function CompoundCalculator() {
  const [currency, setCurrency] = useState<Currency>('EUR');
  const initial = useNumber('5 000');
  const monthly = useNumber('300', 1e7);
  const rate = useNumber('6', 30);
  const duration = useNumber('25', 60);
  const expenses = useNumber('', 1e7);

  const sharePath = useUrlState('/finance/interets-composes/', {
    region: choiceParam(currency, setCurrency, { EUR: 'FR', CHF: 'CH', CAD: 'QC' }),
    capital: numberParam(initial),
    versement: numberParam(monthly),
    taux: numberParam(rate),
    duree: numberParam(duration),
    depenses: numberParam(expenses),
  });

  const years = Math.max(1, Math.round(duration.value));
  const base = { initial: initial.value, monthly: monthly.value, annualRate: rate.value / 100 };
  const { initial: i0, monthly: m0, annualRate: r0 } = base;
  const rows = useMemo(() => computeCompound({ initial: i0, monthly: m0, annualRate: r0, years }), [i0, m0, r0, years]);
  const end = rows[rows.length - 1]!;

  const target = fireTarget(expenses.value);
  const months = expenses.value > 0 ? monthsToTarget(target, base) : null;

  const unit = CURRENCY_LABEL[currency];
  const money = (n: number, decimals = 0) => formatMoney(n, currency, decimals);
  const rateLabel = formatPercent(rate.value / 100, 2);
  const term = `${years} an${years > 1 ? 's' : ''}`;

  return (
    <ToolFrame
      fields={
        <>
          <Segmented label="Devise" value={currency} onChange={setCurrency} options={CURRENCY_OPTIONS} />
          <FieldGrid>
            <NumberField label="Capital initial" state={initial} unit={unit} slider={{ max: 100_000, step: 500 }} />
            <NumberField label="Versement mensuel" state={monthly} unit={unit} slider={{ max: 3000, step: 10 }} />
            <NumberField label="Rendement annuel" state={rate} unit="%" slider={{ max: 15, step: 0.1 }} hint="Hypothèse, frais déduits. Ce taux n'est pas garanti." />
            <NumberField label="Durée" state={duration} unit="ans" slider={{ min: 1, max: 60, step: 1 }} hint="En années entières, 60 au maximum." />
          </FieldGrid>
          <NumberField
            label="Objectif FIRE : vos dépenses mensuelles"
            state={expenses}
            unit={unit}
            hint="Facultatif. Donne le capital à viser pour vivre de votre épargne."
          />
        </>
      }
    >
      <ResultPanel
        title={`Capital après ${term}`}
        value={money(end.total)}
        note={`Avec un rendement de ${rateLabel} par an, avant impôt et inflation`}
        split={[
        { label: 'Intérêts gagnés', value: end.interest, display: money(end.interest), tone: 'green' },
        { label: 'Capital versé', value: end.contributed, display: money(end.contributed), tone: 'blue' },
      ]}
        stats={[
          { label: 'Part des intérêts', value: end.total > 0 ? formatPercent(end.interest / end.total, 0) : '—' },
          { label: 'Capital de départ', value: money(initial.value) },
        ]}
        copyText={`Capital après ${term} : ${money(end.total)}\nVersé : ${money(end.contributed)}\nIntérêts : ${money(end.interest)}\nHypothèse : ${rateLabel} par an`}
        shareText={`${money(monthly.value)} par mois pendant ${term} à ${rateLabel} : ${money(end.total)}, dont ${money(end.interest)} d'intérêts. Et vous, combien pourriez-vous atteindre ?`}
        sharePath={sharePath}
      >
        {expenses.value > 0 && (
          <div className="mb-6 rounded-xl bg-canvas p-4">
            <p className="font-semibold">Objectif FIRE : {money(target)}</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              {months === null
                ? "Avec ces hypothèses, l'objectif n'est pas atteint en 100 ans. Augmentez le versement ou réduisez les dépenses visées."
                : months === 0
                  ? 'Votre capital initial atteint déjà cet objectif.'
                  : `Atteint en ${formatDuration(months)} avec ces hypothèses.`}
            </p>
          </div>
        )}
        <GrowthChart rows={rows} currency={currency} />
      </ResultPanel>
    </ToolFrame>
  );
}
