'use client';

import { useState } from 'react';
import { CheckField, FieldGrid, NumberField, Segmented, SelectField, useNumber, type NumberState } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { AffiliateBox } from '../AffiliateBox';
import { ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { COUNTRY_CODES, COUNTRY_CURRENCY, COUNTRY_OPTIONS, type Country3 } from '../ui/countries';
import { choiceParam, flagParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { computeOffer, type Family, type OfferResult } from '@/lib/calc/job-offer';
import { CANTONS, type Canton } from '@/lib/calc/swiss-tax';
import { CURRENCY_LABEL, formatMoney, formatPercent } from '@/lib/format';

const PATH = '/finance/comparateur-offre-emploi/';
const NAMES: Record<Country3, string> = { FR: 'France', CH: 'Suisse', QC: 'Québec' };
const EXAMPLE: Record<Country3, string> = { FR: '45 000', CH: '90 000', QC: '75 000' };
const FAMILIES: { value: Family; label: string }[] = [
  { value: 'single', label: 'Personne seule' },
  { value: 'couple', label: 'Couple, un seul revenu' },
  { value: 'couple1', label: 'Couple et 1 enfant' },
  { value: 'couple2', label: 'Couple et 2 enfants' },
  { value: 'couple3', label: 'Couple et 3 enfants' },
];
const FAMILY_CODES: Record<Family, string> = { single: 'seul', couple: 'couple', couple1: 'couple-1', couple2: 'couple-2', couple3: 'couple-3' };
const CANTON_CODES: Record<Canton, string> = { GE: 'GE', VD: 'VD', VS: 'VS', FR: 'FR', NE: 'NE', BE: 'BE', ZH: 'ZH' };
const CANTON_OPTIONS = (Object.keys(CANTONS) as Canton[]).map((value) => ({ value, label: CANTONS[value] }));
/** Sous ce seuil, l'écart est plus petit que la précision du calcul. */
const TIE = 0.03;

interface Offer {
  country: Country3;
  setCountry: (c: Country3) => void;
  gross: NumberState;
  canton: Canton;
  setCanton: (c: Canton) => void;
  executive: boolean;
  setExecutive: (v: boolean) => void;
}

function useOffer(initial: Country3): Offer {
  const [country, setCountry] = useState(initial);
  const [canton, setCanton] = useState<Canton>('GE');
  const [executive, setExecutive] = useState(false);
  const gross = useNumber(EXAMPLE[initial], 5e6);
  return { country, setCountry, gross, canton, setCanton, executive, setExecutive };
}

const offerParams = (id: string, o: Offer) => ({
  [`pays-${id}`]: choiceParam(o.country, o.setCountry, COUNTRY_CODES),
  [`brut-${id}`]: numberParam(o.gross),
  [`canton-${id}`]: when(o.country === 'CH', choiceParam(o.canton, o.setCanton, CANTON_CODES)),
  [`cadre-${id}`]: when(o.country === 'FR', flagParam(o.executive, o.setExecutive)),
});

function OfferFields({ name, offer: o }: { name: string; offer: Offer }) {
  const change = (next: Country3) => {
    o.setCountry(next);
    o.gross.setText(EXAMPLE[next]);
  };
  return (
    <div className="space-y-4 rounded-xl border border-line bg-canvas p-4">
      <h2 className="text-lg font-semibold">{name}</h2>
      <Segmented label={`Pays, ${name.toLowerCase()}`} hideLabel value={o.country} onChange={change} options={COUNTRY_OPTIONS} />
      <FieldGrid>
        <NumberField label="Salaire brut annuel" state={o.gross} unit={CURRENCY_LABEL[COUNTRY_CURRENCY[o.country]]} />
        {o.country === 'CH' && <SelectField label="Canton" value={o.canton} onChange={o.setCanton} options={CANTON_OPTIONS} />}
        {o.country === 'FR' && <div className="self-end"><CheckField label="Statut cadre" checked={o.executive} onChange={o.setExecutive} /></div>}
      </FieldGrid>
    </div>
  );
}

export function JobOfferCalculator() {
  const a = useOffer('FR');
  const b = useOffer('CH');
  const [family, setFamily] = useState<Family>('single');
  const chf = useNumber('0,9237', 1000);
  const cad = useNumber('1,5321', 1000);

  const sharePath = useUrlState(PATH, {
    ...offerParams('a', a),
    ...offerParams('b', b),
    foyer: choiceParam(family, setFamily, FAMILY_CODES),
    chf: numberParam(chf),
    cad: numberParam(cad),
  });

  const perEuro: Record<Country3, number> = { FR: 1, CH: chf.value, QC: cad.value };
  const compute = (o: Offer) => computeOffer({ country: o.country, gross: o.gross.value, family, canton: o.canton, executive: o.executive });
  const ra = compute(a);
  const rb = compute(b);
  const local = (o: Offer, n: number) => formatMoney(n, COUNTRY_CURRENCY[o.country], 0);
  const euro = (n: number) => formatMoney(n, 'EUR', 0);
  const inEuro = (o: Offer, n: number) => (perEuro[o.country] > 0 ? n / perEuro[o.country] : NaN);

  const ready = a.gross.value > 0 && b.gross.value > 0;
  const comparable = ready && ra.realNet > 0 && rb.realNet > 0;
  const bWins = rb.realNet > ra.realNet;
  const [best, other] = bWins ? [rb, ra] : [ra, rb];
  const lead = comparable ? best.realNet / other.realNet - 1 : 0;
  const tie = comparable && lead < TIE;
  const winner = bWins ? b : a;
  const winnerName = `Offre ${bWins ? 'B' : 'A'}, ${NAMES[winner.country]}`;
  const value = !ready ? '—' : !comparable ? winnerName : tie ? 'Offres équivalentes' : `${winnerName} : +${formatPercent(lead, 0)}`;
  const nominal = inEuro(b, rb.net) - inEuro(a, ra.net);
  const verdict = !ready
    ? 'Indiquez les deux salaires bruts.'
    : tie
      ? "L'écart de pouvoir d'achat est inférieur à 3 % : départagez-les sur le poste, le logement et la famille."
      : "Écart de pouvoir d'achat, une fois l'impôt, les cotisations et les prix locaux pris en compte.";

  const best12 = Math.max(ra.realNet, rb.realNet, 1);
  const rows: [string, (o: Offer, r: OfferResult) => string][] = [
    ['Salaire brut', (o, r) => local(o, r.gross)],
    ['Cotisations', (o, r) => local(o, -r.contributions)],
    ['Impôts sur le revenu', (o, r) => local(o, -r.tax)],
    ['Assurance maladie (LAMal)', (o, r) => (o.country === 'CH' ? local(o, -r.health) : 'Comprise')],
    ['Net disponible par an', (o, r) => local(o, r.net)],
    ['Net disponible par mois', (o, r) => local(o, r.net / 12)],
    ['Net par mois, converti', (o, r) => euro(inEuro(o, r.net) / 12)],
    ["Pouvoir d'achat par mois*", (_, r) => euro(r.realNet / 12)],
  ];

  return (
    <>
    <ToolFrame
      fields={
        <>
          <OfferFields name="Offre A" offer={a} />
          <OfferFields name="Offre B" offer={b} />
          <FieldGrid>
            <SelectField label="Situation familiale" value={family} onChange={setFamily} options={FAMILIES} hint="Couple marié, ou pacsé en France." />
          </FieldGrid>
          <FieldGrid>
            <NumberField label="1 € en francs suisses" state={chf} unit="CHF" hint="Cours du 28 décembre 2026, modifiable." />
            <NumberField label="1 € en dollars canadiens" state={cad} unit="$ CAD" hint="Cours du 28 décembre 2026, modifiable." />
          </FieldGrid>
        </>
      }
    >
      <ResultPanel
        regions={[a.country, b.country]}
        title="Verdict"
        value={value}
        valueClassName="text-3xl break-words"
        note={verdict}
        gauge={
          <div className="space-y-4">
            <p className="text-sm font-medium text-slate-300">Pouvoir d&apos;achat par mois, aux prix français</p>
            <Meter label={`Offre A, ${NAMES[a.country]}`} display={euro(ra.realNet / 12)} ratio={ra.realNet / best12} />
            <Meter label={`Offre B, ${NAMES[b.country]}`} display={euro(rb.realNet / 12)} ratio={rb.realNet / best12} />
          </div>
        }
        stats={[
          { label: 'Net par mois, offre A', value: local(a, ra.net / 12) },
          { label: 'Net par mois, offre B', value: local(b, rb.net / 12) },
        ]}
        copyText={`Offre A (${NAMES[a.country]}) : ${local(a, ra.gross)} brut, ${local(a, ra.net)} disponible par an\nOffre B (${NAMES[b.country]}) : ${local(b, rb.gross)} brut, ${local(b, rb.net)} disponible par an\nVerdict : ${value}`}
        shareText="Je viens de comparer deux offres d'emploi entre la France, la Suisse et le Québec, après impôts et coût de la vie. Et vous, où gagneriez-vous le plus ?"
        sharePath={sharePath}
      >
        <div className="mb-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Les deux offres côte à côte">
          <table className="w-full text-right text-sm">
            <caption className="mb-2 text-left text-base font-semibold">Les deux offres côte à côte</caption>
            <thead>
              <tr className="text-slate-600">
                <td />
                <th scope="col" className="px-2 py-2 font-medium">A, {NAMES[a.country]}</th>
                <th scope="col" className="py-2 pl-2 font-medium">B, {NAMES[b.country]}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, cell]) => (
                <tr key={label} className={`border-t border-line ${label.startsWith('Net disponible') || label.startsWith('Pouvoir') ? 'font-semibold text-navy' : 'text-slate-700'}`}>
                  <th scope="row" className="py-2.5 pr-2 text-left font-[inherit]">{label}</th>
                  <td className="px-2 py-2.5 whitespace-nowrap">{cell(a, ra)}</td>
                  <td className="py-2.5 pl-2 whitespace-nowrap">{cell(b, rb)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-6 text-slate-600">
          * Somme qu&apos;il faudrait en France pour acheter la même chose, selon les prix moyens de chaque pays.
          {ready && Number.isFinite(nominal) && ` Au simple taux de change, l'offre ${nominal >= 0 ? 'B' : 'A'} rapporte ${euro(Math.abs(nominal))} de plus par an.`}
          {' '}Les allocations familiales ne sont pas comptées.
        </p>
      </ResultPanel>
    </ToolFrame>
    <AffiliateBox tool="comparateur-offre-emploi" regions={[a.country, b.country]} />
    </>
  );
}
