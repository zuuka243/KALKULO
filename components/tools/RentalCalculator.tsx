'use client';

import { useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { AffiliateBox } from '../AffiliateBox';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { COUNTRY_CODES, COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from '../ui/countries';
import { choiceParam, numberParam, useUrlState } from '../ui/useUrlState';
import { computeRental } from '@/lib/calc/rental';
import { CURRENCY_LABEL, formatMoney, formatPercent } from '@/lib/format';

const PATH = '/finance/rentabilite-locative/';

/** Valeurs d'exemple : prix, frais, travaux, loyer, taxe, charges, assurance, gestion, mensualité. */
const PRESETS: Record<Country3, string[]> = {
  FR: ['150 000', '12 000', '0', '750', '900', '600', '350', '1 130', '854'],
  CH: ['600 000', '18 000', '0', '2 000', '900', '2 400', '500', '2 000', '1 300'],
  QC: ['400 000', '6 000', '0', '2 100', '3 200', '1 500', '1 100', '1 800', '1 750'],
};

export function RentalCalculator() {
  const [country, setCountry] = useState<Country3>('FR');
  const p = PRESETS.FR;
  const price = useNumber(p[0]!);
  const fees = useNumber(p[1]!);
  const works = useNumber(p[2]!);
  const rent = useNumber(p[3]!);
  const tax = useNumber(p[4]!);
  const charges = useNumber(p[5]!);
  const insurance = useNumber(p[6]!);
  const management = useNumber(p[7]!);
  const payment = useNumber(p[8]!);
  const vacancy = useNumber('4', 100);

  const sharePath = useUrlState(PATH, {
    region: choiceParam(country, setCountry, COUNTRY_CODES),
    prix: numberParam(price),
    frais: numberParam(fees),
    travaux: numberParam(works),
    loyer: numberParam(rent),
    vacance: numberParam(vacancy),
    taxe: numberParam(tax),
    charges: numberParam(charges),
    assurance: numberParam(insurance),
    gestion: numberParam(management),
    mensualite: numberParam(payment),
  });

  const changeCountry = (next: Country3) => {
    setCountry(next);
    [price, fees, works, rent, tax, charges, insurance, management, payment].forEach((state, i) => state.setText(PRESETS[next][i]!));
  };

  const currency = COUNTRY_CURRENCY[country];
  const unit = CURRENCY_LABEL[currency];
  const money = (n: number) => formatMoney(n, currency, 0);
  const r = computeRental({
    price: price.value, fees: fees.value, works: works.value, rent: rent.value, vacancy: vacancy.value / 100, propertyTax: tax.value,
    charges: charges.value, insurance: insurance.value, management: management.value, loanPayment: payment.value,
  });
  const percent = (v: number | null) => (v === null ? '—' : formatPercent(v, 2));
  const signed = `${r.monthlyCashflow > 0 ? '+' : ''}${money(r.monthlyCashflow)}`;

  return (
    <>
    <ToolFrame
      fields={
        <>
          <Segmented label="Pays du bien" hideLabel value={country} onChange={changeCountry} options={COUNTRY_OPTIONS} />
          <h2 className="text-lg font-semibold">L&apos;achat</h2>
          <FieldGrid>
            <NumberField label="Prix d'achat" state={price} unit={unit} />
            <NumberField label="Frais d'acquisition" state={fees} unit={unit} hint="Notaire, mutation, agence, garantie." />
            <NumberField label="Travaux et meubles" state={works} unit={unit} />
            <NumberField label="Mensualité du crédit" state={payment} unit={unit} hint="Assurance comprise. 0 pour un achat comptant." />
          </FieldGrid>
          <h2 className="text-lg font-semibold">La location</h2>
          <FieldGrid>
            <NumberField label="Loyer mensuel, hors charges" state={rent} unit={unit} />
            <NumberField label="Vacance locative" state={vacancy} unit="%" slider={{ max: 25, step: 1 }} hint="4 % ≈ deux semaines vides par an ; 8 % ≈ un mois." />
          </FieldGrid>
          <h2 className="text-lg font-semibold">Les charges annuelles</h2>
          <FieldGrid>
            <NumberField label={country === 'QC' ? 'Taxes municipale et scolaire' : country === 'CH' ? 'Impôt foncier' : 'Taxe foncière'} state={tax} unit={unit} />
            <NumberField label="Charges non récupérables" state={charges} unit={unit} />
            <NumberField label={country === 'FR' ? 'Assurance PNO' : 'Assurance du bien'} state={insurance} unit={unit} />
            <NumberField label="Gestion et entretien" state={management} unit={unit} hint="Agence, petites réparations." />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[country]}
        title="Rentabilité nette de charges"
        value={percent(r.netYield)}
        note={`Avant impôt, sur ${money(r.totalCost)} investis.`}
        split={[
          { label: 'Reste après charges', value: Math.max(0, r.netIncome), display: money(r.netIncome), tone: 'green' },
          { label: 'Charges', value: r.expenses, display: money(r.expenses), tone: 'blue' },
          { label: 'Vacance', value: r.vacancyLoss, display: money(r.vacancyLoss), tone: 'amber' },
        ]}
        stats={[
          { label: 'Rentabilité brute', value: percent(r.grossYield) },
          { label: 'Cashflow par mois', value: signed },
          { label: 'Loyers par an', value: money(r.grossRent) },
          { label: 'Cashflow par an', value: money(r.monthlyCashflow * 12) },
        ]}
        copyText={`Rentabilité brute : ${percent(r.grossYield)}\nRentabilité nette de charges : ${percent(r.netYield)}\nCashflow mensuel avant impôt : ${signed}`}
        shareText={`Rentabilité brute ${percent(r.grossYield)}, nette ${percent(r.netYield)} : l'écart surprend. Et votre projet locatif ?`}
        sharePath={sharePath}
      >
        <Breakdown
          caption="Du loyer au cashflow, par an"
          rows={[
            { label: 'Loyers encaissés sans interruption', value: money(r.grossRent) },
            { label: 'Vacance locative', value: money(-r.vacancyLoss) },
            { label: 'Taxe, charges, assurance et gestion', value: money(-r.expenses) },
            { label: 'Revenu net de charges', value: money(r.netIncome), strong: true },
            { label: 'Mensualités de crédit', value: money(-payment.value * 12) },
            { label: 'Cashflow avant impôt', value: money(r.monthlyCashflow * 12), strong: true },
          ]}
        />
        <p className="text-sm leading-6 text-slate-600">
          {r.monthlyCashflow < 0
            ? `Vous devrez ajouter ${money(-r.monthlyCashflow)} par mois de votre poche, avant impôt. Une partie de la mensualité rembourse toutefois le capital.`
            : 'Le loyer couvre toutes les charges et le crédit, avant impôt.'}
        </p>
      </ResultPanel>
    </ToolFrame>
    <AffiliateBox tool="rentabilite-locative" regions={[country]} />
    </>
  );
}
