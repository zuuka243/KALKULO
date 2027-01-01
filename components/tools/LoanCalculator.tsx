'use client';

import { useMemo, useState } from 'react';
import { FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { ResultPanel } from '../ui/ResultPanel';
import { choiceParam, numberParam, useUrlState } from '../ui/useUrlState';
import { computeLoan } from '@/lib/calc/loan';
import { CURRENCY_LABEL, formatMoney, formatNumber, formatPercent, type Currency } from '@/lib/format';

type Market = 'FR' | 'CH' | 'QC';

const PATH = '/finance/pret-immobilier/';
const CURRENCIES: Record<Market, Currency> = { FR: 'EUR', CH: 'CHF', QC: 'CAD' };
const PREVIEW_ROWS = 5;

export function LoanCalculator() {
  const [market, setMarket] = useState<Market>('FR');
  const amount = useNumber('250 000');
  const rate = useNumber('3,5', 30);
  const years = useNumber('20', 40);
  const insurance = useNumber('0,34', 5);
  const [showAll, setShowAll] = useState(false);

  const sharePath = useUrlState(PATH, {
    region: choiceParam(market, setMarket, { FR: 'FR', CH: 'CH', QC: 'QC' }),
    montant: numberParam(amount),
    taux: numberParam(rate),
    duree: numberParam(years),
    assurance: numberParam(insurance),
  });

  const currency = CURRENCIES[market];
  const money = (n: number, decimals = 2) => formatMoney(n, currency, decimals);

  const duration = Math.max(1, Math.round(years.value));
  const loan = useMemo(
    () =>
      computeLoan({
        principal: amount.value,
        annualRate: rate.value / 100,
        years: duration,
        insuranceRate: insurance.value / 100,
        compounding: market === 'QC' ? 'semiannual' : 'monthly',
      }),
    [amount.value, rate.value, duration, insurance.value, market],
  );

  const rows = showAll ? loan.schedule : loan.schedule.slice(0, PREVIEW_ROWS);
  const rateLabel = formatPercent(rate.value / 100, 2);
  const term = `${duration} an${duration > 1 ? 's' : ''}`;

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Pays du prêt"
            hideLabel
            value={market}
            onChange={setMarket}
            options={[
              { value: 'FR', label: 'France', flag: 'FR' },
              { value: 'CH', label: 'Suisse', flag: 'CH' },
              { value: 'QC', label: 'Québec', flag: 'QC' },
            ]}
          />
          <FieldGrid>
            <NumberField label="Montant emprunté" state={amount} unit={CURRENCY_LABEL[currency]} slider={{ min: 10_000, max: 1_000_000, step: 5000 }} />
            <NumberField label="Durée" state={years} unit="ans" slider={{ min: 1, max: 40, step: 1 }} hint="En années entières, 40 au maximum." />
            <NumberField
              label="Taux d'intérêt annuel"
              state={rate}
              unit="%"
              slider={{ max: 10, step: 0.05 }}
              hint={market === 'QC' ? 'Taux fixe, capitalisé deux fois par an.' : 'Taux nominal, hors assurance.'}
            />
            <NumberField label="Taux d'assurance annuel" state={insurance} unit="%" slider={{ max: 1, step: 0.01 }} hint="Sur le capital initial. Indiquez 0 sans assurance." />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[market]}
        title="Mensualité, assurance comprise"
        value={money(loan.totalMonthly)}
        note={`${money(amount.value, 0)} sur ${term} à ${rateLabel}`}
        split={[
        { label: 'Capital', value: amount.value, display: money(amount.value, 0), tone: 'green' },
        { label: 'Intérêts', value: loan.totalInterest, display: money(loan.totalInterest, 0), tone: 'blue' },
        { label: 'Assurance', value: loan.totalInsurance, display: money(loan.totalInsurance, 0), tone: 'amber' },
      ]}
        stats={[
          { label: 'Hors assurance', value: money(loan.payment) },
          { label: 'Assurance par mois', value: money(loan.monthlyInsurance) },
          { label: 'Coût total du crédit', value: money(loan.totalCost, 0) },
          { label: 'Total remboursé', value: money(loan.totalRepaid, 0) },
        ]}
        copyText={`Prêt de ${money(amount.value, 0)} sur ${term} à ${rateLabel}\nMensualité : ${money(loan.totalMonthly)} (assurance comprise)\nIntérêts : ${money(loan.totalInterest)}\nCoût total : ${money(loan.totalCost)}`}
        shareText={`Emprunter ${money(amount.value, 0)} sur ${term} à ${rateLabel} coûte ${money(loan.totalCost, 0)} en intérêts et assurance. Et votre projet ?`}
        sharePath={sharePath}
      >
        <div className="mb-6">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tableau d'amortissement">
            <table className="w-full text-right text-sm">
              <caption className="mb-2 text-left text-base font-semibold">
                Tableau d&apos;amortissement par année ({CURRENCY_LABEL[currency]})
              </caption>
              <thead>
                <tr className="text-slate-600">
                  <th scope="col" className="py-2 pr-3 text-left font-medium">Année</th>
                  <th scope="col" className="px-2 py-2 font-medium">Capital</th>
                  <th scope="col" className="px-2 py-2 font-medium">Intérêts</th>
                  <th scope="col" className="hidden px-2 py-2 font-medium sm:table-cell">Assurance</th>
                  <th scope="col" className="py-2 pl-2 font-medium whitespace-nowrap">Restant dû</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((y) => (
                  <tr key={y.year} className="border-t border-line whitespace-nowrap">
                    <th scope="row" className="py-2.5 pr-3 text-left font-medium">{y.year}</th>
                    {[y.principalPaid, y.interestPaid, y.insurancePaid, y.balance].map((n, i) => (
                      <td key={i} className={`px-2 py-2.5 last:pr-0 ${i === 2 ? 'hidden sm:table-cell' : ''}`}>{formatNumber(n, 0, currency === 'CHF')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loan.schedule.length > PREVIEW_ROWS && (
            <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} className="mt-2 min-h-11 text-sm font-semibold text-trust hover:underline">
              {showAll ? 'Réduire le tableau' : `Afficher les ${loan.schedule.length} années`}
            </button>
          )}
        </div>
      </ResultPanel>
    </ToolFrame>
  );
}
