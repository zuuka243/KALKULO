'use client';

import { useMemo, useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { AffiliateBox } from '../AffiliateBox';
import { ResultPanel } from '../ui/ResultPanel';
import { SplitGauge } from '../ui/gauges';
import { COUNTRY_CODES, COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from '../ui/countries';
import { choiceParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { HORIZON, computeRentOrBuy } from '@/lib/calc/rent-or-buy';
import { CURRENCY_LABEL, formatMoney } from '@/lib/format';
import { CompareChart } from './CompareChart';

const PATH = '/finance/louer-ou-acheter/';
const MILESTONES = [5, 10, 15, 20];

/** Valeurs d'exemple : prix, frais, apport, taux, charges annuelles, loyer. */
const PRESETS: Record<Country3, [string, string, string, string, string, string]> = {
  FR: ['250 000', '8', '50 000', '3,4', '2 800', '1 050'],
  CH: ['900 000', '3', '210 000', '1,8', '9 000', '2 500'],
  QC: ['450 000', '1,5', '60 000', '4,5', '7 000', '1 800'],
};

export function RentOrBuyCalculator() {
  const [country, setCountry] = useState<Country3>('FR');
  const p = PRESETS.FR;
  const price = useNumber(p[0]);
  const fees = useNumber(p[1], 20);
  const deposit = useNumber(p[2]);
  const rate = useNumber(p[3], 15);
  const costs = useNumber(p[4]);
  const rent = useNumber(p[5]);
  const years = useNumber('25', 30);
  const insurance = useNumber('0,3', 5);
  const savings = useNumber('3', 15);
  const growth = useNumber('1', 15);
  const rentGrowth = useNumber('1,5', 15);
  const saleFees = useNumber('5', 20);

  const sharePath = useUrlState(PATH, {
    region: choiceParam(country, setCountry, COUNTRY_CODES),
    prix: numberParam(price),
    frais: numberParam(fees),
    apport: numberParam(deposit),
    taux: numberParam(rate),
    duree: numberParam(years),
    assurance: when(country === 'FR', numberParam(insurance)),
    charges: numberParam(costs),
    loyer: numberParam(rent),
    epargne: numberParam(savings),
    hausse: numberParam(growth),
    'hausse-loyer': numberParam(rentGrowth),
    revente: numberParam(saleFees),
  });

  const changeCountry = (next: Country3) => {
    setCountry(next);
    [price, fees, deposit, rate, costs, rent].forEach((state, i) => state.setText(PRESETS[next][i]!));
  };

  const currency = COUNTRY_CURRENCY[country];
  const unit = CURRENCY_LABEL[currency];
  const money = (n: number) => formatMoney(n, currency, 0);
  const insuranceRate = country === 'FR' ? insurance.value / 100 : 0;
  const duration = Math.max(1, Math.round(years.value));

  const r = useMemo(
    () => computeRentOrBuy({
      price: price.value, feeRate: fees.value / 100, deposit: deposit.value, annualRate: rate.value / 100, years: duration, insuranceRate,
      ownerCosts: costs.value, rent: rent.value, rentGrowth: rentGrowth.value / 100, savingsRate: savings.value / 100,
      priceGrowth: growth.value / 100, saleFeeRate: saleFees.value / 100, compounding: country === 'QC' ? 'semiannual' : 'monthly',
    }),
    [price.value, fees.value, deposit.value, rate.value, duration, insuranceRate, costs.value, rent.value, rentGrowth.value, savings.value, growth.value, saleFees.value, country],
  );
  const ready = price.value > 0 && rent.value > 0;
  const value = !ready ? '—' : r.breakEven ? `${r.breakEven} an${r.breakEven > 1 ? 's' : ''}` : `Plus de ${HORIZON} ans`;
  const ten = r.rows[9]!;
  const gap = ten.owner - ten.tenant;

  return (
    <>
    <ToolFrame
      fields={
        <>
          <Segmented label="Pays du logement" hideLabel value={country} onChange={changeCountry} options={COUNTRY_OPTIONS} />
          <h2 className="text-lg font-semibold">Si vous achetez</h2>
          <FieldGrid>
            <NumberField label="Prix du logement" state={price} unit={unit} />
            <NumberField label={country === 'FR' ? 'Frais de notaire' : 'Frais de mutation et de notaire'} state={fees} unit="% du prix" />
            <NumberField label="Apport" state={deposit} unit={unit} />
            <NumberField label="Durée du prêt" state={years} unit="ans" slider={{ min: 5, max: 30, step: 1 }} />
            <NumberField label="Taux du prêt" state={rate} unit="%" slider={{ max: 10, step: 0.05 }} />
            {country === 'FR' && <NumberField label="Assurance emprunteur" state={insurance} unit="% / an" />}
            <NumberField label="Taxe foncière, charges et entretien" state={costs} unit={`${unit} / an`} hint="Hors charges que paierait aussi un locataire." />
          </FieldGrid>
          <h2 className="text-lg font-semibold">Si vous louez</h2>
          <FieldGrid>
            <NumberField label="Loyer mensuel, hors charges" state={rent} unit={unit} />
            <NumberField label="Rendement de l'épargne" state={savings} unit="% / an" hint="Net d'impôt et de frais." />
          </FieldGrid>
          <h2 className="text-lg font-semibold">Vos hypothèses</h2>
          <FieldGrid>
            <NumberField label="Hausse annuelle du prix du bien" state={growth} unit="% / an" slider={{ max: 6, step: 0.1 }} hint="Testez aussi 0 % : c'est ce qui change le plus le résultat." />
            <NumberField label="Hausse annuelle du loyer" state={rentGrowth} unit="% / an" />
            <NumberField label="Frais à la revente" state={saleFees} unit="% du prix" />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[country]}
        title="L'achat devient gagnant après"
        value={value}
        note={!ready ? 'Indiquez un prix et un loyer.' : r.breakEven ? `Si vous revendez avant, louer vous laisse un patrimoine plus élevé.` : "Avec ces hypothèses, louer et placer la différence reste plus avantageux."}
        gauge={
          <>
            <p className="mb-3 text-sm font-medium text-slate-300">Patrimoine après 10 ans</p>
            <SplitGauge
              parts={[
                { label: 'En achetant', value: Math.max(0, ten.owner), display: money(ten.owner), tone: 'blue' },
                { label: 'En louant', value: Math.max(0, ten.tenant), display: money(ten.tenant), tone: 'green' },
              ]}
            />
          </>
        }
        stats={[
          { label: 'Prêt nécessaire', value: money(r.loan) },
          { label: 'Mensualité', value: money(r.monthlyPayment) },
          { label: 'Dépense par mois, achat', value: money(r.ownerMonthly) },
          { label: 'Dépense par mois, location', value: money(rent.value) },
        ]}
        imageRows={[
          { label: 'Patrimoine à 10 ans, achat', value: money(ten.owner) },
          { label: 'Patrimoine à 10 ans, location', value: money(ten.tenant) },
        ]}
        copyText={`Louer ou acheter : l'achat devient gagnant après ${value.toLowerCase()}\nPatrimoine à 10 ans en achetant : ${money(ten.owner)}\nPatrimoine à 10 ans en louant : ${money(ten.tenant)}`}
        shareText={r.breakEven ? `Pour ce projet, acheter ne devient gagnant qu'après ${value}. Et pour le vôtre ?` : 'Pour ce projet, louer reste plus avantageux que d’acheter. Et pour le vôtre ?'}
        sharePath={sharePath}
      >
        {ready && (
          <>
            <CompareChart rows={r.rows} breakEven={r.breakEven} currency={currency} />
            <div className="mb-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Patrimoine à 5, 10, 15 et 20 ans">
              <table className="w-full text-right text-sm">
                <caption className="mb-2 text-left text-base font-semibold">Patrimoine net comparé</caption>
                <thead>
                  <tr className="text-slate-600">
                    <th scope="col" className="py-2 text-left font-medium">Durée</th>
                    <th scope="col" className="px-2 py-2 font-medium">Achat</th>
                    <th scope="col" className="px-2 py-2 font-medium">Location</th>
                    <th scope="col" className="py-2 pl-2 font-medium">Avantage</th>
                  </tr>
                </thead>
                <tbody>
                  {MILESTONES.map((y) => {
                    const row = r.rows[y - 1]!;
                    return (
                      <tr key={y} className="border-t border-line whitespace-nowrap">
                        <th scope="row" className="py-2.5 text-left font-medium">{y} ans</th>
                        <td className="px-2 py-2.5">{money(row.owner)}</td>
                        <td className="px-2 py-2.5">{money(row.tenant)}</td>
                        <td className="py-2.5 pl-2 font-semibold">{row.owner > row.tenant ? 'Achat' : 'Location'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Écart après 10 ans : {money(Math.abs(gap))} en faveur de {gap > 0 ? "l'achat" : 'la location'}. Le patrimoine de l&apos;achat est la
              valeur du bien, moins les frais de revente et le capital restant dû.
            </p>
          </>
        )}
      </ResultPanel>
    </ToolFrame>
    <AffiliateBox tool="louer-ou-acheter" regions={[country]} />
    </>
  );
}
