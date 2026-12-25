'use client';

import { useState } from 'react';
import { FieldGrid, NumberField, Segmented, SelectField, useNumber } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { choiceParam, numberParam, useUrlState, when } from '../ui/useUrlState';
import {
  ACTIVITY, ADULT_AGE, BMI_CATEGORIES, IN_TO_CM, LB_TO_KG, basalMetabolism, bmi, bmiCategory, normalWeightRange,
  type ActivityId, type Sex,
} from '@/lib/calc/health';
import { formatNumber } from '@/lib/format';

type Units = 'metric' | 'imperial';

const PATH = '/sante/imc-calories/';
const GAUGE = { min: 15, max: 45 };
const COLORS: Record<string, string> = {
  under: 'bg-sky-500', normal: 'bg-emerald-500', over: 'bg-amber-400', ob1: 'bg-orange-500', ob2: 'bg-red-600', ob3: 'bg-red-800',
};
const position = (v: number) => ((Math.min(Math.max(v, GAUGE.min), GAUGE.max) - GAUGE.min) / (GAUGE.max - GAUGE.min)) * 100;

const ACTIVITY_CODES = Object.fromEntries(Object.keys(ACTIVITY).map((k) => [k, k])) as Record<ActivityId, string>;
const ACTIVITY_OPTIONS = (Object.keys(ACTIVITY) as ActivityId[]).map((k) => ({ value: k, label: ACTIVITY[k].label }));

export function BmiCalculator() {
  const [units, setUnits] = useState<Units>('metric');
  const cm = useNumber('170', 250);
  const kg = useNumber('70', 400);
  const ft = useNumber('5', 8);
  const inches = useNumber('7', 11.9);
  const lb = useNumber('154', 880);
  const age = useNumber('35', 120);
  const [sex, setSex] = useState<Sex>('female');
  const [activity, setActivity] = useState<ActivityId>('light');

  const metric = units === 'metric';
  // Données de santé : écrites après « # », jamais envoyées au serveur ni jointes aux messages publics.
  const sharePath = useUrlState(PATH, {
    unites: choiceParam(units, setUnits, { metric: 'metrique', imperial: 'imperial' }),
    taille: when(metric, numberParam(cm)),
    poids: when(metric, numberParam(kg)),
    pieds: when(!metric, numberParam(ft)),
    pouces: when(!metric, numberParam(inches)),
    livres: when(!metric, numberParam(lb)),
    age: numberParam(age),
    sexe: choiceParam(sex, setSex, { female: 'femme', male: 'homme' }),
    activite: choiceParam(activity, setActivity, ACTIVITY_CODES),
  }, true);

  const heightCm = metric ? cm.value : (ft.value * 12 + inches.value) * IN_TO_CM;
  const weightKg = metric ? kg.value : lb.value * LB_TO_KG;
  const plausible = heightCm >= 100 && weightKg >= 20;
  const adult = age.value >= ADULT_AGE;

  const value = bmi(weightKg, heightCm);
  const category = bmiCategory(value);
  const range = normalWeightRange(heightCm);
  const bmr = basalMetabolism(sex, weightKg, heightCm, age.value);
  const needs = bmr * ACTIVITY[activity].factor;

  const kcal = (n: number) => `${formatNumber(Math.round(n / 10) * 10)} kcal`;
  const weight = (n: number) => (metric ? `${formatNumber(n, 1)} kg` : `${formatNumber(n / LB_TO_KG)} lb`);
  const shown = formatNumber(value, 1);
  const interpret = plausible && adult;

  return (
    <ToolFrame
      fields={
        <>
          <Segmented
            label="Unités"
            hideLabel
            value={units}
            onChange={setUnits}
            options={[{ value: 'metric', label: 'cm et kg' }, { value: 'imperial', label: 'pieds et livres' }]}
          />
          <FieldGrid>
            {metric ? (
              <>
                <NumberField key="cm" label="Taille" state={cm} unit="cm" slider={{ min: 130, max: 220, step: 1 }} />
                <NumberField key="kg" label="Poids" state={kg} unit="kg" slider={{ min: 35, max: 180, step: 1 }} />
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField key="ft" label="Taille" state={ft} unit="pi" />
                  <NumberField key="in" label="Pouces" state={inches} unit="po" />
                </div>
                <NumberField key="lb" label="Poids" state={lb} unit="lb" slider={{ min: 80, max: 400, step: 1 }} />
              </>
            )}
            <NumberField label="Âge" state={age} unit="ans" slider={{ min: 18, max: 100, step: 1 }} />
            <Segmented label="Sexe" value={sex} onChange={setSex} options={[{ value: 'female', label: 'Femme' }, { value: 'male', label: 'Homme' }]} />
          </FieldGrid>
          <SelectField label="Activité physique" value={activity} onChange={setActivity} options={ACTIVITY_OPTIONS} />
        </>
      }
    >
      <ResultPanel
        title="Votre IMC"
        value={plausible ? shown : '—'}
        note={
          !plausible
            ? 'Indiquez une taille et un poids pour obtenir un résultat.'
            : adult
              ? category.label
              : "Avant 18 ans, l'IMC se lit sur une courbe de croissance, avec un professionnel de santé."
        }
        gauge={interpret && <Gauge value={value} label={`IMC de ${shown} : ${category.label}`} />}
        stats={
          interpret
            ? [
                { label: 'Métabolisme de base, par jour', value: kcal(bmr) },
                { label: 'Besoins estimés, par jour', value: kcal(needs) },
                { label: 'Poids pour un IMC normal', value: `${weight(range.min).split(' ')[0]} à ${weight(range.max)}` },
              ]
            : undefined
        }
        copyText={`IMC : ${shown}${interpret ? ` (${category.label})\nMétabolisme de base : ${kcal(bmr)} par jour\nBesoins estimés : ${kcal(needs)} par jour` : ''}`}
        shareText="Je viens de calculer mon IMC et mes besoins caloriques avec KALKULO. À ton tour, c’est gratuit et confidentiel :"
        sharePath={sharePath}
        messagePath={PATH}
      >
        {interpret && (
          <>
            <Breakdown
              caption="Classification de l'OMS (adultes)"
              rows={BMI_CATEGORIES.map((c) => ({ label: c.label, value: c.range, strong: c.id === category.id }))}
            />
            <p className="mb-6 text-sm leading-6 text-slate-600">
              Repère statistique, qui ne remplace pas un avis médical. L&apos;IMC ne distingue pas le muscle de la graisse et ne
              s&apos;applique pas pendant la grossesse.
            </p>
          </>
        )}
      </ResultPanel>
    </ToolFrame>
  );
}

function Gauge({ value, label }: { value: number; label: string }) {
  let from = GAUGE.min;
  return (
    <div role="img" aria-label={label} className="pt-8">
      <div className="relative">
        <div className="absolute -top-8 -translate-x-1/2 text-center transition-[left]" style={{ left: `clamp(1.25rem, ${position(value)}%, calc(100% - 1.25rem))` }}>
          <span className="block text-sm font-bold">{formatNumber(value, 1)}</span>
          <span aria-hidden="true" className="mx-auto block size-0 border-x-[6px] border-t-8 border-x-transparent border-t-white" />
        </div>
        <div className="flex h-4 gap-0.5 overflow-hidden rounded-full">
          {BMI_CATEGORIES.map((c) => {
            const to = Math.min(c.max, GAUGE.max);
            const width = to - from;
            from = to;
            return <span key={c.id} className={COLORS[c.id]} style={{ flex: `${width} 0 0` }} />;
          })}
        </div>
        <div className="relative mt-1.5 h-4 text-xs text-slate-300">
          {[18.5, 25, 30, 35, 40].map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${position(t)}%` }}>{String(t).replace('.', ',')}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
