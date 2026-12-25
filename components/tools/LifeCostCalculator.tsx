'use client';

import { useState } from 'react';
import { FieldGrid, NumberField, Segmented, TextField, useNumber, type SliderRange } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { choiceParam, numberParam, textParam, useUrlState } from '../ui/useUrlState';
import { formatHours, lifeCost, type IncomePeriod } from '@/lib/calc/lifetime';
import { CURRENCY_LABEL, formatMoney, formatNumber, formatPercent, type Currency } from '@/lib/format';

const PATH = '/lifestyle/cout-en-heures-de-vie/';
const ITEM_MAX = 40;
const INCOME_SLIDER: Record<IncomePeriod, SliderRange> = {
  hour: { max: 150, step: 1 },
  month: { max: 15_000, step: 50 },
  year: { max: 180_000, step: 500 },
};

export function LifeCostCalculator() {
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [item, setItem] = useState('');
  const price = useNumber('1 200');
  const income = useNumber('2 000');
  const [period, setPeriod] = useState<IncomePeriod>('month');
  const week = useNumber('35', 100);

  const sharePath = useUrlState(PATH, {
    prix: numberParam(price),
    salaire: numberParam(income),
    periode: choiceParam(period, setPeriod, { hour: 'heure', month: 'mois', year: 'an' }),
    heures: numberParam(week),
    region: choiceParam(currency, setCurrency, { EUR: 'FR', CHF: 'CH', CAD: 'QC' }),
    nom: textParam(item, setItem, ITEM_MAX),
  });

  const unit = CURRENCY_LABEL[currency];
  const money = (n: number, d = 2) => formatMoney(n, currency, d);
  const r = lifeCost(price.value, income.value, period, week.value);

  const what = item.trim() || 'Cet achat';
  const hours = r ? formatHours(r.hours) : '—';
  const workdays = r ? `${formatNumber(r.days, r.days < 10 ? 1 : 0)} jour${r.days >= 2 ? 's' : ''}` : '—';

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Devise"
            value={currency}
            onChange={setCurrency}
            options={[{ value: 'EUR', label: '€' }, { value: 'CHF', label: 'CHF' }, { value: 'CAD', label: '$ CAD' }]}
          />
          <FieldGrid>
            <TextField label="Nom de l'achat" value={item} onChange={setItem} maxLength={ITEM_MAX} hint="Facultatif. Apparaît dans le message à partager." />
            <NumberField label="Prix de l'achat" state={price} unit={unit} slider={{ max: 5000, step: 10 }} />
            <NumberField label="Revenu net" state={income} unit={unit} slider={INCOME_SLIDER[period]} />
            <Segmented
              label="Période du revenu"
              value={period}
              onChange={setPeriod}
              options={[{ value: 'hour', label: 'Heure' }, { value: 'month', label: 'Mois' }, { value: 'year', label: 'Année' }]}
            />
            <NumberField label="Temps de travail par semaine" state={week} unit="heures" slider={{ min: 1, max: 60, step: 1 }} />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        title={`${what} vous coûte`}
        value={r ? `${hours} de travail` : '—'}
        valueClassName="text-4xl break-words"
        note={r ? `Soit ${workdays} de travail` : 'Indiquez un revenu et un temps de travail supérieurs à zéro.'}
        gauge={r && <Meter label="Part d'un mois de revenu" display={formatPercent(r.monthShare, 0)} ratio={r.monthShare} />}
        copyText={r ? `${what} : ${money(price.value)}\n${hours} de travail, soit ${workdays}\nRevenu net horaire : ${money(r.hourly)}` : ''}
        shareText={r ? `${what} coûte ${hours} de ma vie selon KALKULO ! Fais le test avec ton salaire :` : 'Combien d’heures de travail coûtent vos achats ?'}
        tiktokText={r ? `POV : ${item.trim() || 'ton achat'} à ${money(price.value, 0)} = ${hours} de ta vie au travail ⏳\nTu l'achètes quand même ?\n#argent #budget #travail #kalkulo` : undefined}
        sharePath={sharePath}
        imageRows={r ? [
          { label: 'Prix', value: money(price.value) },
          { label: "Part d'un mois de revenu", value: formatPercent(r.monthShare, 0) },
        ] : undefined}
      >
        {r && (
          <Breakdown
            caption="Détail du calcul"
            rows={[
              { label: 'Revenu net horaire', value: money(r.hourly) },
              { label: 'Heures de travail', value: hours },
              { label: `Jours de travail de ${formatHours(week.value / 5)}`, value: workdays },
              { label: "Part d'un mois de revenu", value: formatPercent(r.monthShare, 0) },
            ]}
          />
        )}
      </ResultPanel>
    </ToolFrame>
  );
}
