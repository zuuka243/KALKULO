'use client';

import { useState } from 'react';
import { NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { choiceParam, numberParam, useUrlState } from '../ui/useUrlState';
import { VAT_RATES, computeVat, type VatCountry, type VatDirection } from '@/lib/calc/vat';
import { CURRENCY_LABEL, formatMoney, formatPercent, type Currency } from '@/lib/format';

const PATH = '/finance/calculateur-tva/';
const CURRENCIES: Record<VatCountry, Currency> = { FR: 'EUR', CH: 'CHF', QC: 'CAD', BE: 'EUR' };

export function VatCalculator() {
  const [country, setCountry] = useState<VatCountry>('FR');
  const [rateId, setRateId] = useState('fr-20');
  const [direction, setDirection] = useState<VatDirection>('ht-ttc');
  const amount = useNumber('100');

  const currency = CURRENCIES[country];
  const rates = VAT_RATES[country];
  // Au changement de pays, l'ancien taux n'existe plus : on revient au taux normal.
  const vat = rates.find((r) => r.id === rateId) ?? rates[0]!;
  const r = computeVat(amount.value, vat, direction);

  const sharePath = useUrlState(PATH, {
    region: choiceParam(country, setCountry, { FR: 'FR', CH: 'CH', QC: 'QC', BE: 'BE' }),
    sens: choiceParam(direction, setDirection, { 'ht-ttc': 'ht-ttc', 'ttc-ht': 'ttc-ht' }),
    montant: numberParam(amount),
    taux: { value: vat.id, set: setRateId },
  });

  const money = (n: number) => formatMoney(n, currency);
  const toGross = direction === 'ht-ttc';
  const taxName = country === 'QC' ? 'TPS et TVQ' : 'TVA';
  const rateLabel = formatPercent(vat.rate);
  // « Avant taxes / taxes comprises » est l'usage au Québec.
  const [netLabel, grossLabel] = country === 'QC' ? ['Prix avant taxes', 'Prix taxes comprises'] : ['Prix HT', 'Prix TTC'];

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Pays"
            hideLabel
            value={country}
            onChange={setCountry}
            options={[
              { value: 'FR', label: 'France', flag: 'FR' },
              { value: 'CH', label: 'Suisse', flag: 'CH' },
              { value: 'QC', label: 'Québec', flag: 'QC' },
              { value: 'BE', label: 'Belgique', flag: 'BE' },
            ]}
          />
          <Segmented
            label="Sens du calcul"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'ht-ttc', label: 'HT vers TTC' },
              { value: 'ttc-ht', label: 'TTC vers HT' },
            ]}
          />
          <NumberField label={toGross ? netLabel : grossLabel} state={amount} unit={CURRENCY_LABEL[currency]} slider={{ max: 1000, step: 5 }} />
          <Segmented
            label="Taux"
            value={vat.id}
            onChange={setRateId}
            options={rates.map((v) => ({ value: v.id, label: `${formatPercent(v.rate)} · ${v.label}` }))}
          />
        </>
      }
    >
      <ResultPanel
        regions={country === 'BE' ? [] : [country]}
        title={toGross ? grossLabel : netLabel}
        value={money(toGross ? r.gross : r.net)}
        note={`${taxName} au taux de ${rateLabel}`}
        split={[
        { label: netLabel, value: r.net, display: money(r.net), tone: 'green' },
        { label: taxName, value: r.tax, display: money(r.tax), tone: 'blue' },
      ]}
        copyText={`${netLabel} : ${money(r.net)}\n${r.parts.map((p) => `${p.name} (${formatPercent(p.rate)}) : ${money(p.amount)}`).join('\n')}\n${grossLabel} : ${money(r.gross)}`}
        shareText={`Sur un prix de ${money(r.gross)}, les taxes représentent ${money(r.tax)} (${rateLabel}). Vérifiez vos prix HT et TTC ici :`}
        sharePath={sharePath}
      >
        <Breakdown
          caption="Détail du calcul"
          rows={[
            { label: netLabel, value: money(r.net) },
            ...r.parts.map((p) => ({ label: p.name, rate: formatPercent(p.rate), value: money(p.amount) })),
            ...(r.parts.length > 1 ? [{ label: 'Total des taxes', rate: rateLabel, value: money(r.tax) }] : []),
            { label: grossLabel, value: money(r.gross), strong: true },
          ]}
        />
      </ResultPanel>
    </ToolFrame>
  );
}
