'use client';

import { useMemo, useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { AffiliateBox } from '../AffiliateBox';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { COUNTRY_CODES, COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from '../ui/countries';
import { choiceParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { BORROW, computeBorrowing, quebecMinDeposit, stressRate, swissTheoreticalCost } from '@/lib/calc/borrowing';
import { CURRENCY_LABEL, formatMoney, formatNumber, formatPercent } from '@/lib/format';

type Period = 'month' | 'year';
const PATH = '/finance/capacite-emprunt/';

/** Valeurs d'exemple : revenu mensuel, apport, taux, frais d'achat. */
const PRESETS: Record<Country3, [string, string, string, string]> = {
  FR: ['4 000', '30 000', '3,4', '8'],
  CH: ['14 000', '220 000', '1,8', '3'],
  QC: ['8 300', '60 000', '4,5', '1,5'],
};

export function BorrowingCalculator() {
  const [country, setCountry] = useState<Country3>('FR');
  const [period, setPeriod] = useState<Period>('month');
  const income = useNumber(PRESETS.FR[0]);
  const debts = useNumber('0');
  const deposit = useNumber(PRESETS.FR[1]);
  const years = useNumber('25', 30);
  const rate = useNumber(PRESETS.FR[2], 15);
  const insurance = useNumber('0,3', 5);
  const housing = useNumber('470');
  const fees = useNumber(PRESETS.FR[3], 20);

  const sharePath = useUrlState(PATH, {
    region: choiceParam(country, setCountry, COUNTRY_CODES),
    revenu: numberParam(income),
    periode: choiceParam(period, setPeriod, { month: 'mois', year: 'an' }),
    credits: numberParam(debts),
    apport: numberParam(deposit),
    duree: when(country !== 'CH', numberParam(years)),
    taux: numberParam(rate),
    assurance: when(country === 'FR', numberParam(insurance)),
    logement: when(country === 'QC', numberParam(housing)),
    frais: numberParam(fees),
  });

  const changeCountry = (next: Country3) => {
    const [i, d, r, f] = PRESETS[next];
    setCountry(next);
    setPeriod('month');
    income.setText(i);
    deposit.setText(d);
    rate.setText(r);
    fees.setText(f);
  };
  const changePeriod = (next: Period) => {
    if (next === period) return;
    setPeriod(next);
    if (income.text.trim()) income.setText(formatNumber(next === 'year' ? income.value * 12 : income.value / 12));
  };

  const currency = COUNTRY_CURRENCY[country];
  const unit = CURRENCY_LABEL[currency];
  const money = (n: number) => formatMoney(n, currency, 0);
  const monthlyIncome = period === 'year' ? income.value / 12 : income.value;
  const duration = Math.max(5, Math.round(years.value));
  const annualRate = rate.value / 100;

  const r = useMemo(
    () => computeBorrowing({
      country, income: monthlyIncome, debts: debts.value, deposit: deposit.value, years: duration, annualRate,
      insuranceRate: insurance.value / 100, housingCosts: housing.value, feeRate: fees.value / 100,
    }),
    [country, monthlyIncome, debts.value, deposit.value, duration, annualRate, insurance.value, housing.value, fees.value],
  );
  const swiss = swissTheoreticalCost(r.price, r.loan);
  const down = deposit.value - r.fees;

  const note =
    r.loan <= 0
      ? r.limitedBy === 'deposit' ? "L'apport ne couvre pas le minimum exigé et les frais." : 'Vos crédits et charges atteignent déjà la limite des prêteurs.'
      : r.limitedBy === 'deposit' ? "C'est votre apport qui limite le projet, pas votre revenu." : `Limité par votre revenu. ${country === 'CH' ? 'Charges calculées à 5 %.' : `Prêt sur ${duration} ans.`}`;

  return (
    <>
    <ToolFrame
      fields={
        <>
          <Segmented label="Pays du projet" hideLabel value={country} onChange={changeCountry} options={COUNTRY_OPTIONS} />
          <Segmented label="Période du revenu" value={period} onChange={changePeriod} options={[{ value: 'month', label: 'Par mois' }, { value: 'year', label: 'Par an' }]} />
          <FieldGrid>
            <NumberField label={country === 'FR' ? 'Revenus nets du foyer' : 'Revenus bruts du foyer'} state={income} unit={unit} hint={country === 'FR' ? 'Net avant impôt sur le revenu.' : 'Les prêteurs partent du salaire brut.'} />
            <NumberField label="Autres crédits et pensions, par mois" state={debts} unit={unit} />
            <NumberField label="Apport personnel" state={deposit} unit={unit} hint={country === 'CH' ? 'Dont la moitié au moins hors 2e pilier.' : undefined} />
            {country !== 'CH' && (
              <NumberField
                label="Durée du prêt" state={years} unit="ans" slider={{ min: 5, max: 30, step: 1 }}
                hint={country === 'FR' && duration > BORROW.FR.maxYears ? 'Au-delà de 25 ans, la règle française bloque en général le dossier (27 ans avec travaux).' : 'De 5 à 30 ans.'}
              />
            )}
            <NumberField label="Taux d'intérêt annuel" state={rate} unit="%" slider={{ max: 10, step: 0.05 }} hint={country === 'QC' ? `Capacité testée à ${formatPercent(stressRate(annualRate), 2)}.` : country === 'CH' ? 'Sert à la mensualité réelle ; la banque calcule à 5 %.' : 'Hors assurance.'} />
            {country === 'FR' && <NumberField label="Assurance emprunteur" state={insurance} unit="% / an" hint="Sur le capital initial." />}
            {country === 'QC' && <NumberField label="Taxes et chauffage, par mois" state={housing} unit={unit} hint="Ajoutez la moitié des frais de copropriété." />}
            <NumberField label="Frais d'achat" state={fees} unit="% du prix" hint={country === 'FR' ? 'Environ 7 à 8 % dans l’ancien, 2 à 3 % dans le neuf.' : country === 'CH' ? 'Notaire, registre et droits : très variable selon le canton.' : 'Droits de mutation, notaire et inspection.'} />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[country]}
        title="Montant maximal empruntable"
        value={money(r.loan)}
        note={note}
        gauge={
          <Meter
            label={country === 'FR' ? "Taux d'endettement" : country === 'CH' ? 'Charges théoriques / revenu brut' : 'Amortissement total de la dette (ATD)'}
            display={monthlyIncome > 0 ? `${formatPercent(r.debtRatio, 1)} sur ${formatPercent(r.maxRatio, 1)}` : '—'}
            ratio={r.debtRatio / r.maxRatio}
            over={r.debtRatio > r.maxRatio + 1e-6}
          />
        }
        stats={[
          { label: 'Prix du bien visé', value: money(r.price) },
          { label: 'Budget total, frais inclus', value: money(r.budget) },
          { label: 'Mensualité estimée', value: money(r.payment) },
          { label: "Frais d'achat", value: money(r.fees) },
        ]}
        copyText={`Capacité d'emprunt : ${money(r.loan)}\nPrix du bien visé : ${money(r.price)}\nBudget total avec apport : ${money(r.budget)}\nMensualité estimée : ${money(r.payment)}`}
        shareText="Je viens d'estimer ma capacité d'emprunt immobilier. Et vous, combien pouvez-vous emprunter ?"
        sharePath={sharePath}
      >
        {country === 'CH' ? (
          <Breakdown
            caption="Charges annuelles retenues par la banque"
            rows={[
              { label: 'Intérêts théoriques', rate: '5 %', value: money(swiss.interest) },
              { label: 'Entretien', rate: '1 % du prix', value: money(swiss.maintenance) },
              { label: 'Amortissement jusqu’aux deux tiers', rate: '15 ans', value: money(swiss.amortization) },
              { label: 'Total', value: money(swiss.total), strong: true },
            ]}
          />
        ) : (
          <Breakdown
            caption="Le calcul du prêteur, par mois"
            rows={[
              { label: country === 'FR' ? 'Mensualité, assurance comprise' : `Prêt au taux d'admissibilité`, rate: country === 'QC' ? formatPercent(stressRate(annualRate), 2) : undefined, value: money(Math.max(0, r.assessedCost - (country === 'QC' ? housing.value : 0))) },
              ...(country === 'QC' ? [{ label: 'Taxes et chauffage', value: money(housing.value) }] : []),
              { label: 'Autres crédits et pensions', value: money(debts.value) },
              { label: 'Total', rate: monthlyIncome > 0 ? `${formatPercent(r.debtRatio, 1)} du revenu` : undefined, value: money(r.assessedCost + debts.value), strong: true },
            ]}
          />
        )}
        {country === 'QC' && r.price > 0 && (
          <p className="text-sm leading-6 text-slate-600">
            Mise de fonds : {money(Math.max(0, down))}, pour un minimum de {money(quebecMinDeposit(r.price))}.
            {down < r.price * 0.2 && " Sous 20 %, l'assurance prêt hypothécaire s'ajoute à l'emprunt et la durée est en général limitée à 25 ans (30 ans pour un premier achat ou une construction neuve)."}
          </p>
        )}
      </ResultPanel>
    </ToolFrame>
    <AffiliateBox tool="capacite-emprunt" regions={[country]} />
    </>
  );
}
