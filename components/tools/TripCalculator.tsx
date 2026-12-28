'use client';

import { useState } from 'react';
import { CheckField, FieldGrid, NumberField, Segmented, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { choiceParam, flagParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import { TRIP_PRICES, computeTrip, type Energy } from '@/lib/calc/trip';
import { CURRENCY_LABEL, formatMoney, formatNumber, type Currency } from '@/lib/format';

const PATH = '/lifestyle/cout-trajet/';
const CONSUMPTION: Record<Energy, string> = { petrol: '6,5', diesel: '5,3', electric: '17' };
const LOSS = 0.1;

const text = (n: number) => String(n).replace('.', ',');

export function TripCalculator() {
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [energy, setEnergy] = useState<Energy>('petrol');
  const [roundTrip, setRoundTrip] = useState(false);
  const [homeCharging, setHomeCharging] = useState(true);
  const distance = useNumber('465', 100_000);
  const consumption = useNumber(CONSUMPTION.petrol, 200);
  const price = useNumber(text(TRIP_PRICES.EUR.petrol), 1000);
  const tolls = useNumber('0');
  const people = useNumber('1', 100);

  const sharePath = useUrlState(PATH, {
    devise: choiceParam(currency, setCurrency, { EUR: 'eur', CHF: 'chf', CAD: 'cad' }),
    energie: choiceParam(energy, setEnergy, { petrol: 'essence', diesel: 'diesel', electric: 'electrique' }),
    distance: numberParam(distance),
    trajet: choiceParam(roundTrip ? 'two' : 'one', (v: 'one' | 'two') => setRoundTrip(v === 'two'), { one: 'aller', two: 'aller-retour' }),
    conso: numberParam(consumption),
    prix: numberParam(price),
    pertes: when(energy === 'electric', choiceParam(homeCharging ? 'yes' : 'no', (v: 'yes' | 'no') => setHomeCharging(v === 'yes'), { yes: 'oui', no: 'non' })),
    peages: numberParam(tolls),
    personnes: numberParam(people),
  });

  const changeEnergy = (next: Energy) => {
    setEnergy(next);
    consumption.setText(CONSUMPTION[next]);
    price.setText(text(TRIP_PRICES[currency][next]));
  };
  const changeCurrency = (next: Currency) => {
    setCurrency(next);
    price.setText(text(TRIP_PRICES[next][energy]));
  };

  const electric = energy === 'electric';
  const unit = electric ? 'kWh' : 'L';
  const label = CURRENCY_LABEL[currency];
  const money = (n: number) => formatMoney(n, currency);
  const travellers = Math.max(1, Math.round(people.value));
  const r = computeTrip({
    distance: distance.value, roundTrip, energy, consumption: consumption.value, unitPrice: price.value,
    chargingLoss: homeCharging ? LOSS : 0, tolls: tolls.value, people: travellers,
  });
  const km = `${formatNumber(r.totalDistance, r.totalDistance % 1 ? 1 : 0)}\u00a0km`;
  const used = `${formatNumber(r.energyUsed, 1)}\u00a0${unit}`;

  return (
    <ToolFrame
      fields={
        <>
          <Segmented label="Énergie du véhicule" hideLabel value={energy} onChange={changeEnergy} options={[{ value: 'petrol', label: 'Essence' }, { value: 'diesel', label: 'Diesel' }, { value: 'electric', label: 'Électrique' }]} />
          <Segmented label="Monnaie" value={currency} onChange={changeCurrency} options={[{ value: 'EUR', label: 'Euro', flag: 'FR' }, { value: 'CHF', label: 'Franc suisse', flag: 'CH' }, { value: 'CAD', label: 'Dollar', flag: 'QC' }]} />
          <Segmented label="Trajet" value={roundTrip ? 'two' : 'one'} onChange={(v) => setRoundTrip(v === 'two')} options={[{ value: 'one', label: 'Aller simple' }, { value: 'two', label: 'Aller-retour' }]} />
          <FieldGrid>
            <NumberField label="Distance d'un aller" state={distance} unit="km" slider={{ max: 1500, step: 5 }} />
            <NumberField label="Consommation" state={consumption} unit={`${unit} / 100 km`} slider={{ max: electric ? 40 : 20, step: 0.1 }} hint="Celle qu'affiche votre ordinateur de bord." />
            <NumberField label={electric ? 'Prix du kWh' : 'Prix du litre'} state={price} unit={label} hint={electric ? 'Tarif à domicile. Une borne rapide coûte souvent 2 à 3 fois plus.' : 'Prix indicatif, à remplacer par celui de votre station.'} />
            <NumberField label="Péages, trajet complet" state={tolls} unit={label} />
            <NumberField label="Personnes à bord" state={people} hint="Avec la personne qui conduit." slider={{ min: 1, max: 9, step: 1 }} />
          </FieldGrid>
          {electric && <CheckField label="Ajouter 10 % de pertes de recharge" checked={homeCharging} onChange={setHomeCharging} />}
        </>
      }
    >
      <ResultPanel
        title="Coût total du trajet"
        value={money(r.total)}
        note={`${km}, ${roundTrip ? 'aller-retour' : 'aller simple'}`}
        split={[
          { label: electric ? 'Recharge' : 'Carburant', value: r.energyCost, display: money(r.energyCost), tone: 'green' },
          { label: 'Péages', value: tolls.value, display: money(tolls.value), tone: 'blue' },
        ]}
        stats={[
          { label: 'Coût par personne', value: money(r.perPerson) },
          { label: 'Consommation totale', value: used },
          { label: electric ? 'Recharge aux 100 km' : 'Carburant aux 100 km', value: money(r.per100Km) },
          { label: 'Personnes à bord', value: String(travellers) },
        ]}
        copyText={`Trajet de ${km} : ${money(r.total)}\nPar personne (${travellers}) : ${money(r.perPerson)}\nConsommation : ${used}`}
        shareText={`${km} en voiture : ${money(r.total)}, soit ${money(r.perPerson)} par personne. Et votre prochain trajet ?`}
        sharePath={sharePath}
      >
        <Breakdown
          caption="Et si la voiture était plus ou moins remplie ?"
          rows={[1, 2, 3, 4, 5].map((n) => ({ label: n === 1 ? '1 personne' : `${n} personnes`, value: `${money(r.total / n)} chacune`, strong: n === travellers }))}
        />
        <p className="text-sm leading-6 text-slate-600">Ce calcul ne compte pas l&apos;usure, l&apos;entretien, l&apos;assurance ni le stationnement.</p>
      </ResultPanel>
    </ToolFrame>
  );
}
