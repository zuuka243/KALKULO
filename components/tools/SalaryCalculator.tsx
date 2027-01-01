'use client';

import { useState } from 'react';
import { CheckField, FieldGrid, NumberField, RangeField, Segmented, SelectField, useNumber, type NumberState } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { choiceParam, flagParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import {
  FR_MAX_WITHHOLDING, QC, computeFrance, computeQuebec, computeSwiss,
  type ChAge, type FrStatus, type Line,
} from '@/lib/calc/salary';
import { CURRENCY_LABEL, formatMoney, formatNumber, formatPercent, type Currency } from '@/lib/format';
import { parseUrlNumber } from '@/lib/share-url';

type Country = 'FR' | 'CH' | 'QC';
type Period = 'month' | 'year';

const PATH = '/finance/salaire-brut-net/';
const PERIOD_CODES: Record<Period, string> = { month: 'mois', year: 'an' };
const CURRENCIES: Record<Country, Currency> = { FR: 'EUR', CH: 'CHF', QC: 'CAD' };

const PERIODS: { value: Period; label: string }[] = [
  { value: 'month', label: 'Par mois' },
  { value: 'year', label: 'Par an' },
];

const FR_STATUSES: { value: FrStatus; label: string }[] = [
  { value: 'non-cadre', label: 'Non-cadre' },
  { value: 'cadre', label: 'Cadre' },
  { value: 'public', label: 'Fonction publique' },
];

const CH_AGES: { value: ChAge; label: string }[] = [
  { value: 'under25', label: 'Moins de 25 ans' },
  { value: '25-34', label: '25 à 34 ans' },
  { value: '35-44', label: '35 à 44 ans' },
  { value: '45-54', label: '45 à 54 ans' },
  { value: '55-65', label: '55 à 65 ans' },
];

const share = (part: number, whole: number) => (whole > 0 ? formatPercent(part / whole, 1) : '—');

const lineRow = (currency: Currency) => (l: Line) => ({
  label: l.label,
  rate: l.rate === undefined ? undefined : formatPercent(l.rate),
  value: formatMoney(-l.amount, currency),
});

export function SalaryCalculator() {
  const [country, setCountry] = useState<Country>('FR');
  const currency = CURRENCIES[country];
  const unit = CURRENCY_LABEL[currency];

  const frGross = useNumber('3 000');
  const [frPeriod, setFrPeriod] = useState<Period>('month');
  const [status, setStatus] = useState<FrStatus>('non-cadre');
  const [withholding, setWithholding] = useState(0);

  const chGross = useNumber('7 000');
  const [chPeriod, setChPeriod] = useState<Period>('month');
  const [months, setMonths] = useState<'12' | '13'>('12');
  const [age, setAge] = useState<ChAge>('35-44');
  const [extended, setExtended] = useState(false);

  const qcGross = useNumber('65 000');

  // Un même lien décrit un seul pays : `salaire` et `periode` vont au champ de la région indiquée.
  const swiss = country === 'CH';
  const sharePath = useUrlState(PATH, {
    region: choiceParam(country, setCountry, { FR: 'FR', CH: 'CH', QC: 'QC' }),
    salaire: {
      value: numberParam(country === 'FR' ? frGross : swiss ? chGross : qcGross).value,
      set: (raw, read) => {
        const region = read('region')?.toUpperCase();
        numberParam(region === 'CH' ? chGross : region === 'QC' ? qcGross : frGross).set(raw, read);
      },
    },
    periode: {
      value: country === 'QC' ? '' : PERIOD_CODES[swiss ? chPeriod : frPeriod],
      set: (raw, read) => choiceParam('month', read('region')?.toUpperCase() === 'CH' ? setChPeriod : setFrPeriod, PERIOD_CODES).set(raw, read),
    },
    statut: when(country === 'FR', choiceParam(status, setStatus, { 'non-cadre': 'non-cadre', cadre: 'cadre', public: 'public' })),
    impot: when(country === 'FR' && withholding > 0, {
      value: String(withholding),
      set: (raw) => setWithholding(Math.min(parseUrlNumber(raw) ?? 0, FR_MAX_WITHHOLDING * 100)),
    }),
    versements: when(swiss, choiceParam(months, setMonths, { '12': '12', '13': '13' })),
    age: when(swiss, choiceParam(age, setAge, { under25: '18-24', '25-34': '25-34', '35-44': '35-44', '45-54': '45-54', '55-65': '55-65' })),
    lpp_etendue: when(swiss, flagParam(extended, setExtended)),
  });

  // Changer de période convertit le montant : 3 000 par mois devient 36 000 par an.
  const switchPeriod = (state: NumberState, from: Period, to: Period, pays: number) => {
    if (from !== to) state.setText(formatNumber(to === 'year' ? state.value * pays : state.value / pays));
  };

  const fields = (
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
        ]}
      />
      {country === 'FR' && (
        <>
          <FieldGrid>
            <NumberField key="fr" label="Salaire brut" state={frGross} unit={unit} slider={frPeriod === 'month' ? { min: 1000, max: 12_000, step: 50 } : { min: 12_000, max: 144_000, step: 500 }} />
            <Segmented label="Période du salaire brut" value={frPeriod} onChange={(p) => { switchPeriod(frGross, frPeriod, p, 12); setFrPeriod(p); }} options={PERIODS} />
          </FieldGrid>
          <Segmented label="Statut" value={status} onChange={setStatus} options={FR_STATUSES} />
          <RangeField
            label="Taux de prélèvement à la source"
            value={withholding}
            onChange={setWithholding}
            max={FR_MAX_WITHHOLDING * 100}
            step={0.1}
            display={formatPercent(withholding / 100, 1)}
            hint="Facultatif. Votre taux figure sur votre fiche de paie et sur impots.gouv.fr."
          />
        </>
      )}
      {country === 'CH' && (
        <>
          <FieldGrid>
            <NumberField key="ch" label="Salaire brut" state={chGross} unit={unit} slider={chPeriod === 'month' ? { min: 2000, max: 20_000, step: 100 } : { min: 24_000, max: 240_000, step: 1000 }} />
            <Segmented label="Période du salaire brut" value={chPeriod} onChange={(p) => { switchPeriod(chGross, chPeriod, p, Number(months)); setChPeriod(p); }} options={PERIODS} />
            <SelectField label="Tranche d'âge (LPP)" value={age} onChange={setAge} options={CH_AGES} />
            <Segmented
              label="Nombre de salaires par an"
              value={months}
              onChange={setMonths}
              options={[{ value: '12', label: '12' }, { value: '13', label: '13' }]}
            />
          </FieldGrid>
          <CheckField label="Ma caisse de pension assure le salaire au-delà du plafond légal" checked={extended} onChange={setExtended} />
        </>
      )}
      {country === 'QC' && (
        <NumberField
          key="qc"
          label="Salaire brut annuel"
          state={qcGross}
          unit={unit}
          slider={{ min: 20_000, max: 250_000, step: 1000 }}
          hint="Salarié célibataire, sans personne à charge ni autre déduction."
        />
      )}
    </>
  );

  const common = { sharePath };
  const money = (n: number, decimals = 2) => formatMoney(n, currency, decimals);
  let result: React.ReactNode;

  if (country === 'FR') {
    const annual = frPeriod === 'month' ? frGross.value * 12 : frGross.value;
    const r = computeFrance(annual, status, withholding / 100);
    const monthlyGross = money(annual / 12, 0);
    const taxed = withholding > 0;
    result = (
      <ResultPanel
        regions={[country]}
        {...common}
        title={taxed ? 'Salaire net mensuel après impôt' : 'Salaire net mensuel avant impôt'}
        value={money(r.netAfterTax / 12)}
        note={`Pour ${monthlyGross} brut par mois`}
        split={[
        { label: taxed ? 'Net après impôt' : 'Net', value: r.netAfterTax, display: money(r.netAfterTax / 12), tone: 'green' },
        { label: 'Cotisations', value: r.contributions, display: money(r.contributions / 12), tone: 'blue' },
        ...(taxed ? [{ label: 'Impôt', value: r.incomeTax, display: money(r.incomeTax / 12), tone: 'amber' as const }] : []),
      ]}
        stats={[
          taxed ? { label: 'Net avant impôt', value: money(r.netBeforeTax / 12) } : { label: 'Brut par an', value: money(annual) },
          { label: taxed ? 'Net après impôt, par an' : 'Net par an', value: money(r.netAfterTax) },
        ]}
        copyText={`Salaire brut : ${money(annual / 12)} par mois\nNet avant impôt : ${money(r.netBeforeTax / 12)}\nNet après impôt (${formatPercent(withholding / 100, 1)}) : ${money(r.netAfterTax / 12)}`}
        shareText={`En France, ${monthlyGross} brut par mois donnent ${money(r.netAfterTax / 12, 0)} net${taxed ? ' après impôt' : ' avant impôt'}. Et vous, combien vous reste-t-il ?`}
      >
        <Breakdown
          caption="Du brut au net, par mois"
          rows={[
            { label: 'Salaire brut', value: money(annual / 12) },
            { label: 'Cotisations salariales estimées', rate: formatPercent(r.contributions / (annual || 1), 1), value: money(-r.contributions / 12) },
            { label: 'Net avant impôt', value: money(r.netBeforeTax / 12), strong: true },
            { label: 'Prélèvement à la source', rate: formatPercent(withholding / 100, 1), value: money(-r.incomeTax / 12) },
            { label: 'Net après impôt', value: money(r.netAfterTax / 12), strong: true },
          ]}
        />
      </ResultPanel>
    );
  } else if (country === 'CH') {
    const pays = Number(months);
    const annual = chPeriod === 'month' ? chGross.value * pays : chGross.value;
    const r = computeSwiss(annual, age, extended);
    result = (
      <ResultPanel
        regions={[country]}
        {...common}
        title="Salaire net mensuel"
        value={money(r.net / pays)}
        note={`Versé ${pays} fois par an, avant impôt sur le revenu`}
        split={[
        { label: 'Net par an', value: r.net, display: money(r.net), tone: 'green' },
        { label: 'Cotisations par an', value: r.contributions, display: money(r.contributions), tone: 'blue' },
      ]}
        stats={[
          { label: 'Brut par an', value: money(annual) },
          { label: 'Part des cotisations', value: share(r.contributions, annual) },
        ]}
        copyText={`Salaire brut : ${money(annual)} par an\nNet : ${money(r.net)} par an, soit ${money(r.net / pays)} × ${pays}`}
        shareText={`En Suisse, ${money(annual, 0)} brut par an donnent ${money(r.net, 0)} net après AVS, AC et LPP (avant impôt). Et vous, combien vous reste-t-il ?`}
      >
        <Breakdown
          caption="Du brut au net, par an"
          rows={[
            { label: 'Salaire brut', value: money(annual) },
            ...r.lines.map(lineRow(currency)),
            { label: 'Salaire net', value: money(r.net), strong: true },
          ]}
        />
        <p className="mb-6 text-sm leading-6 text-slate-600">
          Salaire coordonné LPP : {money(r.coordinatedSalary)}. Le taux AANP est une moyenne, le vôtre figure sur votre fiche de salaire.
        </p>
      </ResultPanel>
    );
  } else {
    const r = computeQuebec(qcGross.value);
    const taxes = r.federalTax + r.provincialTax;
    result = (
      <ResultPanel
        regions={[country]}
        {...common}
        title="Salaire net aux 2 semaines"
        value={money(r.netBiweekly)}
        note={`${QC.payPeriods} paies par an, après impôts et cotisations`}
        split={[
        { label: 'Net par an', value: r.netAnnual, display: money(r.netAnnual), tone: 'green' },
        { label: 'Cotisations par an', value: r.totalDeductions - taxes, display: money(r.totalDeductions - taxes), tone: 'blue' },
        { label: 'Impôts par an', value: taxes, display: money(taxes), tone: 'amber' },
      ]}
        stats={[
          { label: 'Brut par an', value: money(r.gross) },
          { label: 'Part des retenues', value: share(r.totalDeductions, r.gross) },
        ]}
        copyText={`Salaire brut : ${money(r.gross)} par an\nNet : ${money(r.netAnnual)} par an, soit ${money(r.netBiweekly)} aux 2 semaines`}
        shareText={`Au Québec, ${money(r.gross, 0)} brut par an donnent ${money(r.netBiweekly, 0)} net aux 2 semaines. Et vous, combien vous reste-t-il ?`}
      >
        <Breakdown
          caption="Du brut au net, par an"
          rows={[
            { label: 'Salaire brut', value: money(r.gross) },
            ...r.lines.map(lineRow(currency)),
            { label: 'Impôt fédéral', value: money(-r.federalTax) },
            { label: 'Impôt du Québec', value: money(-r.provincialTax) },
            { label: 'Salaire net', value: money(r.netAnnual), strong: true },
          ]}
        />
      </ResultPanel>
    );
  }

  return <ToolFrame fields={fields}>{result}</ToolFrame>;
}
