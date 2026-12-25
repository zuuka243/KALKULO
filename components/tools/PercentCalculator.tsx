'use client';

import { useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { choiceParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { discount, percentOf, variation } from '@/lib/calc/percent';
import { formatNumber, formatPercent } from '@/lib/format';

type Mode = 'part' | 'variation' | 'discount';

const PATH = '/calcul/calculateur-pourcentage/';
const MODES: Record<Mode, string> = { part: 'part', variation: 'variation', discount: 'remise' };

/** Au plus deux décimales, sans zéros inutiles. */
const num = (n: number) => {
  const rounded = Math.round(n * 100) / 100;
  return formatNumber(rounded, Number.isInteger(rounded) ? 0 : 2);
};

export function PercentCalculator() {
  const [mode, setMode] = useState<Mode>('part');
  const percent = useNumber('15', 1e6);
  const base = useNumber('80');
  const from = useNumber('80');
  const to = useNumber('100');
  const price = useNumber('60');
  const rebate = useNumber('30', 100);

  const sharePath = useUrlState(PATH, {
    calcul: choiceParam(mode, setMode, MODES),
    pourcentage: when(mode === 'part', numberParam(percent)),
    valeur: when(mode === 'part', numberParam(base)),
    de: when(mode === 'variation', numberParam(from)),
    a: when(mode === 'variation', numberParam(to)),
    prix: when(mode === 'discount', numberParam(price)),
    remise: when(mode === 'discount', numberParam(rebate)),
  });
  let fields: React.ReactNode;
  let result: React.ReactNode;

  if (mode === 'part') {
    const r = percentOf(percent.value, base.value);
    const sentence = `${num(percent.value)} % de ${num(base.value)} = ${num(r)}`;
    fields = (
      <FieldGrid>
        <NumberField key="p" label="Pourcentage" state={percent} unit="%" slider={{ max: 100, step: 1 }} />
        <NumberField key="b" label="De la valeur" state={base} slider={{ max: 1000, step: 5 }} />
      </FieldGrid>
    );
    result = (
      <ResultPanel title={`${num(percent.value)} % de ${num(base.value)}`} value={num(r)} gauge={<Meter label="Part du total" display={`${num(percent.value)} %`} ratio={percent.value / 100} />} copyText={sentence} shareText={`${sentence}. Un pourcentage à vérifier ?`} sharePath={sharePath}>
        <Breakdown
          caption="Et aussi"
          rows={[
            { label: `${num(base.value)} augmenté de ${num(percent.value)} %`, value: num(base.value + r) },
            { label: `${num(base.value)} diminué de ${num(percent.value)} %`, value: num(base.value - r) },
          ]}
        />
      </ResultPanel>
    );
  } else if (mode === 'variation') {
    const v = variation(from.value, to.value);
    const back = variation(to.value, from.value);
    const signed = (r: number | null) => (r === null ? '—' : `${r > 0 ? '+' : ''}${formatPercent(r, 2)}`);
    const sentence = `De ${num(from.value)} à ${num(to.value)} : ${signed(v)}`;
    fields = (
      <FieldGrid>
        <NumberField key="f" label="Valeur de départ" state={from} slider={{ max: 1000, step: 5 }} />
        <NumberField key="t" label="Valeur d'arrivée" state={to} slider={{ max: 1000, step: 5 }} />
      </FieldGrid>
    );
    result = (
      <ResultPanel
        title={v === null || v === 0 ? 'Variation' : v > 0 ? 'Augmentation' : 'Diminution'}
        value={signed(v)}
        note={v === null ? 'La valeur de départ doit être supérieure à zéro.' : `De ${num(from.value)} à ${num(to.value)}`}
        split={v !== null ? [
          { label: v > 0 ? 'Valeur de départ' : "Valeur d'arrivée", value: Math.min(from.value, to.value), display: num(Math.min(from.value, to.value)), tone: 'green' },
          { label: v > 0 ? 'Hausse' : 'Baisse', value: Math.abs(to.value - from.value), display: num(Math.abs(to.value - from.value)), tone: 'blue' },
        ] : undefined}
        copyText={sentence}
        shareText={`${sentence}. Calculez vos variations ici :`}
        sharePath={sharePath}
      >
        <Breakdown
          caption="Détail du calcul"
          rows={[
            { label: 'Écart entre les deux valeurs', value: num(to.value - from.value) },
            { label: "Variation pour revenir au départ", value: signed(back) },
          ]}
        />
      </ResultPanel>
    );
  } else {
    const r = discount(price.value, rebate.value);
    const money = (n: number) => formatNumber(n, 2);
    fields = (
      <FieldGrid>
        <NumberField key="pr" label="Prix d'origine" state={price} slider={{ max: 1000, step: 5 }} />
        <NumberField key="r" label="Remise" state={rebate} unit="%" slider={{ max: 100, step: 1 }} />
      </FieldGrid>
    );
    result = (
      <ResultPanel
        title="Prix après remise"
        value={money(r.final)}
        note={`Au lieu de ${money(price.value)}, avec ${num(rebate.value)} % de remise`}
        split={[
        { label: 'À payer', value: r.final, display: money(r.final), tone: 'green' },
        { label: 'Économie', value: r.saved, display: money(r.saved), tone: 'blue' },
      ]}
        copyText={`Prix d'origine : ${money(price.value)}\nRemise de ${num(rebate.value)} % : ${money(r.saved)}\nPrix final : ${money(r.final)}`}
        shareText={`${num(rebate.value)} % de remise sur ${money(price.value)} : il reste ${money(r.final)} à payer, soit ${money(r.saved)} d'économie.`}
        sharePath={sharePath}
      >
        <Breakdown
          caption="Détail du calcul"
          rows={[
            { label: "Prix d'origine", value: money(price.value) },
            { label: 'Économie', value: money(-r.saved) },
            { label: 'Prix à payer', value: money(r.final), strong: true },
          ]}
        />
      </ResultPanel>
    );
  }

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Type de calcul"
            hideLabel
            value={mode}
            onChange={setMode}
            options={[
              { value: 'part', label: 'X % de Y' },
              { value: 'variation', label: 'Variation en %' },
              { value: 'discount', label: 'Remise' },
            ]}
          />
          {fields}
        </>
      }
    >
      {result}
    </ToolFrame>
  );
}
