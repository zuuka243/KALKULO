'use client';

import { useState } from 'react';
import { FieldGrid, NumberField, Segmented, SelectField, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { AffiliateBox } from '../AffiliateBox';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { COUNTRY_CODES, COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from '../ui/countries';
import { choiceParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { CH_SELF, MICRO, QC_SELF, freelanceNet, revenueForNet, type FreelanceStatus, type MicroActivity } from '@/lib/calc/freelance';
import { CURRENCY_LABEL, formatMoney, formatNumber, formatPercent } from '@/lib/format';

type Mode = 'rate' | 'net';
type Period = 'month' | 'year';
const PATH = '/finance/tjm-freelance/';

const STATUSES: Record<Country3, { value: FreelanceStatus; label: string }[]> = {
  FR: [
    { value: 'fr-micro', label: 'Micro-entreprise' },
    { value: 'fr-eurl', label: 'EURL (gérance majoritaire)' },
    { value: 'fr-sasu', label: 'SASU (présidence salariée)' },
  ],
  CH: [
    { value: 'ch-raison', label: 'Raison individuelle' },
    { value: 'ch-sarl', label: 'Sàrl (associé salarié)' },
  ],
  QC: [
    { value: 'qc-autonome', label: 'Travailleur autonome' },
    { value: 'qc-inc', label: 'Incorporé, tout en salaire' },
  ],
};
const STATUS_CODES: Record<FreelanceStatus, string> = {
  'fr-micro': 'micro', 'fr-eurl': 'eurl', 'fr-sasu': 'sasu', 'ch-raison': 'raison', 'ch-sarl': 'sarl', 'qc-autonome': 'autonome', 'qc-inc': 'inc',
};
const ACTIVITIES: { value: MicroActivity; label: string }[] = [
  { value: 'liberal', label: 'Activité libérale' },
  { value: 'services', label: 'Services artisanaux ou commerciaux' },
  { value: 'vente', label: 'Vente de marchandises' },
];
/** Valeurs d'exemple : TJM, revenu net mensuel visé, frais annuels, jours facturés. */
const PRESETS: Record<Country3, [string, string, string, string]> = {
  FR: ['400', '3 000', '6 000', '140'],
  CH: ['800', '8 000', '15 000', '150'],
  QC: ['525', '5 000', '10 000', '150'],
};

export function FreelanceCalculator() {
  const [mode, setMode] = useState<Mode>('rate');
  const [country, setCountry] = useState<Country3>('FR');
  const [status, setStatus] = useState<FreelanceStatus>('fr-micro');
  const [activity, setActivity] = useState<MicroActivity>('liberal');
  const [period, setPeriod] = useState<Period>('year');
  const rate = useNumber(PRESETS.FR[0], 100_000);
  const target = useNumber(PRESETS.FR[1], 1e7);
  const expenses = useNumber(PRESETS.FR[2]);
  const days = useNumber(PRESETS.FR[3], period === 'year' ? 366 : 31);

  const sharePath = useUrlState(PATH, {
    sens: choiceParam(mode, setMode, { rate: 'tjm', net: 'net' }),
    region: choiceParam(country, setCountry, COUNTRY_CODES),
    statut: choiceParam(status, setStatus, STATUS_CODES),
    activite: when(status === 'fr-micro', choiceParam(activity, setActivity, { liberal: 'liberal', services: 'services', vente: 'vente' })),
    periode: choiceParam(period, setPeriod, { month: 'mois', year: 'an' }),
    jours: numberParam(days),
    tjm: when(mode === 'rate', numberParam(rate)),
    net: when(mode === 'net', numberParam(target)),
    frais: numberParam(expenses),
  });

  const changeCountry = (next: Country3) => {
    setCountry(next);
    setStatus(STATUSES[next][0]!.value);
    setPeriod('year');
    [rate, target, expenses, days].forEach((state, i) => state.setText(PRESETS[next][i]!));
  };
  const changePeriod = (next: Period) => {
    if (next === period) return;
    setPeriod(next);
    if (days.text.trim()) days.setText(formatNumber(next === 'year' ? days.value * 12 : days.value / 12, 1).replace(/,0$/, ''));
  };

  // Un lien modifié à la main peut associer un statut à un autre pays.
  const options = STATUSES[country];
  const current = options.some((o) => o.value === status) ? status : options[0]!.value;
  const currency = COUNTRY_CURRENCY[country];
  const unit = CURRENCY_LABEL[currency];
  const money = (n: number) => formatMoney(n, currency, 0);
  const yearDays = Math.min(366, period === 'year' ? days.value : days.value * 12);

  const revenue = mode === 'rate' ? rate.value * yearDays : revenueForNet(current, target.value * 12, expenses.value, activity);
  const r = freelanceNet(current, revenue, expenses.value, activity);
  const minRate = yearDays > 0 ? Math.ceil(revenue / yearDays - 1e-6) : 0;
  const ready = yearDays > 0 && (mode === 'rate' ? rate.value > 0 : target.value > 0);

  const micro = current === 'fr-micro' ? MICRO[activity] : null;
  const taxNote =
    country === 'FR'
      ? `La TVA s'applique au-delà de ${money(micro?.vatThreshold ?? MICRO.liberal.vatThreshold)} de chiffre d'affaires : elle s'ajoute au tarif, elle ne l'ampute pas.`
      : country === 'CH'
        ? `L'inscription à la TVA est obligatoire dès ${money(CH_SELF.vatThreshold)} de chiffre d'affaires.`
        : `L'inscription à la TPS et à la TVQ est obligatoire au-delà de ${money(QC_SELF.taxThreshold)} de ventes sur quatre trimestres.`;

  return (
    <>
    <ToolFrame
      fields={
        <>
          <Segmented label="Sens du calcul" value={mode} onChange={setMode} options={[{ value: 'rate', label: 'TJM vers revenu net' }, { value: 'net', label: 'Revenu net vers TJM' }]} />
          <Segmented label="Pays d'activité" hideLabel value={country} onChange={changeCountry} options={COUNTRY_OPTIONS} />
          <FieldGrid>
            <SelectField label="Statut" value={current} onChange={setStatus} options={options} />
            {micro && <SelectField label="Type d'activité" value={activity} onChange={setActivity} options={ACTIVITIES} />}
            {mode === 'rate' ? (
              <NumberField label="Tarif journalier, hors taxes" state={rate} unit={unit} slider={{ min: 50, max: 2000, step: 10 }} />
            ) : (
              <NumberField label="Revenu net souhaité, par mois" state={target} unit={unit} hint="Avant impôt sur le revenu." />
            )}
            <NumberField label="Frais professionnels, par an" state={expenses} unit={unit} hint="Matériel, logiciels, assurance, comptable, déplacements." />
            <NumberField label="Jours facturés" state={days} unit={period === 'year' ? 'jours / an' : 'jours / mois'} hint="Jours vendus, hors congés, prospection et administratif." />
            <Segmented label="Jours comptés" value={period} onChange={changePeriod} options={[{ value: 'month', label: 'Par mois' }, { value: 'year', label: 'Par an' }]} />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[country]}
        title={mode === 'rate' ? 'Revenu net par mois, avant impôt' : 'Tarif journalier minimum, hors taxes'}
        value={!ready ? '—' : mode === 'rate' ? money(r.net / 12) : money(minRate)}
        note={!ready ? 'Indiquez vos jours facturés et un montant.' : `${options.find((o) => o.value === current)!.label}, ${formatNumber(yearDays, yearDays % 1 ? 1 : 0)} jours facturés par an.`}
        split={[
          { label: 'Revenu net', value: Math.max(0, r.net), display: money(r.net), tone: 'green' },
          { label: 'Cotisations', value: r.contributions, display: money(r.contributions), tone: 'blue' },
          { label: 'Frais professionnels', value: expenses.value, display: money(expenses.value), tone: 'amber' },
        ]}
        stats={[
          { label: "Chiffre d'affaires par an", value: money(revenue) },
          { label: 'Revenu net par an', value: money(r.net) },
        ]}
        copyText={`${mode === 'rate' ? `TJM : ${money(rate.value)}` : `TJM minimum : ${money(minRate)}`}\nChiffre d'affaires annuel : ${money(revenue)}\nRevenu net avant impôt : ${money(r.net)} par an, ${money(r.net / 12)} par mois`}
        shareText="Je viens de calculer mon TJM et mon revenu net de freelance. Et vous, facturez-vous assez ?"
        sharePath={sharePath}
      >
        <Breakdown
          caption="Du chiffre d'affaires au revenu net, par an"
          rows={[
            { label: "Chiffre d'affaires hors taxes", value: money(revenue) },
            { label: 'Frais professionnels', value: money(-expenses.value) },
            { label: 'Cotisations sociales', rate: revenue > 0 ? `${formatPercent(r.contributions / revenue, 1)} du chiffre d'affaires` : undefined, value: money(-r.contributions) },
            { label: 'Revenu net avant impôt', value: money(r.net), strong: true },
          ]}
        />
        {micro && revenue > micro.ceiling && (
          <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            Ce chiffre d&apos;affaires dépasse le plafond de la micro-entreprise ({money(micro.ceiling)}). Comparez avec une EURL ou une SASU.
          </p>
        )}
        <p className="text-sm leading-6 text-slate-600">
          {taxNote}
          {(current === 'fr-eurl' || current === 'fr-sasu') && ' Les cotisations sont un ordre de grandeur, tout le bénéfice étant versé en rémunération.'}
          {country === 'CH' && ' Le 2e pilier facultatif et les assurances privées ne sont pas déduits pour une raison individuelle.'}
        </p>
      </ResultPanel>
    </ToolFrame>
    <AffiliateBox tool="tjm-freelance" regions={[country]} />
    </>
  );
}
