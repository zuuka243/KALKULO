'use client';

import { useEffect, useState } from 'react';
import { CheckField, DateField, FieldGrid, Segmented } from '../ui/fields';
import { ToolFrame } from '../ui/ToolFrame';
import { Breakdown, ResultPanel } from '../ui/ResultPanel';
import { Meter } from '../ui/gauges';
import { choiceParam, dateParam, flagParam, linkOnly, useUrlState, when } from '../ui/useUrlState';
import { calendarSpan, dateDiff, daysBetween, daysToBirthday, formatSpan, parseDate, toIsoLocal } from '@/lib/calc/dates';
import { formatNumber } from '@/lib/format';

type Mode = 'diff' | 'age';

const PATH = '/dates/difference-dates/';
const MODES: Record<Mode, string> = { diff: 'duree', age: 'age' };
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const days = (n: number) => `${formatNumber(n)} jour${n > 1 ? 's' : ''}`;
const long = (d: Date) => `${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

export function DateCalculator() {
  const [mode, setMode] = useState<Mode>('diff');
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');
  const [inclusive, setInclusive] = useState(false);
  const [workOnly, setWorkOnly] = useState(false);
  const [birth, setBirth] = useState('1990-01-01');
  const [at, setAt] = useState('');

  // La page est générée à l'avance : la date du jour n'est connue que dans le navigateur.
  useEffect(() => setAt((v) => v || toIsoLocal(new Date())), []);

  // La date de naissance ne figure que dans le lien copié, après « # » : ni le serveur ni la publicité ne la lisent dans l'adresse.
  const isAge = mode === 'age';
  const sharePath = useUrlState(PATH, {
    calcul: choiceParam(mode, setMode, MODES),
    debut: when(!isAge, dateParam(start, setStart)),
    fin: when(!isAge, dateParam(end, setEnd)),
    ouvres: when(!isAge, flagParam(workOnly, setWorkOnly)),
    inclus: when(!isAge, flagParam(inclusive, setInclusive)),
    naissance: when(isAge, linkOnly(dateParam(birth, setBirth))),
    au: when(isAge, linkOnly(dateParam(at, setAt))),
  });
  let result: React.ReactNode;

  if (mode === 'diff') {
    const a = parseDate(start);
    const b = parseDate(end);
    const r = a && b ? dateDiff(a, b, inclusive) : null;
    const period = r ? `Du ${long(r.start)} au ${long(r.end)}` : '';
    const main = r ? days(workOnly ? r.workdays : r.days) : '—';
    result = (
      <ResultPanel
        title={workOnly ? 'Jours ouvrés' : 'Nombre de jours'}
        value={main}
        note={r ? `${period}${inclusive ? ' inclus' : ''}` : 'Choisissez deux dates valides.'}
        split={r ? [
          { label: 'Du lundi au vendredi', value: r.workdays, display: days(r.workdays), tone: 'green' },
          { label: 'Samedis et dimanches', value: r.days - r.workdays, display: days(r.days - r.workdays), tone: 'blue' },
        ] : undefined}
        copyText={r ? `${period}${inclusive ? ' inclus' : ''}\n${days(r.days)}, dont ${days(r.workdays)} du lundi au vendredi\nSoit ${formatSpan(r.span)}` : ''}
        shareText={r ? `${period}, il y a ${main}${workOnly ? ' ouvrés' : ''}. Et votre prochaine échéance ?` : 'Calculez le nombre de jours entre deux dates :'}
        sharePath={sharePath}
      >
        {r && (
          <Breakdown
            caption="Détail de la période"
            rows={[
              { label: 'Durée', value: formatSpan(r.span) },
              { label: 'Jours au total', value: formatNumber(r.days) },
              { label: 'Jours ouvrés, du lundi au vendredi', value: formatNumber(r.workdays) },
              { label: 'Samedis et dimanches', value: formatNumber(r.days - r.workdays) },
              { label: 'Semaines complètes', value: formatNumber(Math.floor(r.days / 7)) },
            ]}
          />
        )}
        {r && <p className="mb-6 text-sm leading-6 text-slate-600">Les jours fériés ne sont pas déduits : ils varient selon le pays, le canton ou la région.</p>}
      </ResultPanel>
    );
  } else {
    const b = parseDate(birth);
    const t = parseDate(at);
    const ok = b && t && b <= t;
    const span = ok ? calendarSpan(b, t) : null;
    const lived = ok ? daysBetween(b, t) : 0;
    const next = ok ? daysToBirthday(b, t) : 0;
    result = (
      <ResultPanel
        title="Âge exact"
        value={span ? formatSpan(span) : '—'}
        valueClassName="text-3xl break-words sm:text-4xl"
        note={ok ? `Au ${long(t)}` : 'La date de naissance doit précéder la date du calcul.'}
        gauge={ok && <Meter label="Prochain anniversaire" display={next === 0 ? "Aujourd'hui" : `Dans ${days(next)}`} ratio={next === 0 ? 1 : 1 - next / 366} />}
        copyText={span ? `Âge : ${formatSpan(span)}\nSoit ${days(lived)}` : ''}
        shareText={ok ? `J'ai vécu ${days(lived)} selon KALKULO. Et toi, combien ?` : 'Calculez votre âge exact :'}
        sharePath={sharePath}
        messagePath={`${PATH}?calcul=age`}
        imageRows={[{ label: 'Jours vécus', value: formatNumber(lived) }, { label: 'Prochain anniversaire', value: next === 0 ? "Aujourd'hui" : `Dans ${days(next)}` }]}
      >
        {span && (
          <Breakdown
            caption="En chiffres"
            rows={[
              { label: 'Jours vécus', value: formatNumber(lived) },
              { label: 'Semaines vécues', value: formatNumber(Math.floor(lived / 7)) },
              { label: 'Mois vécus', value: formatNumber(span.years * 12 + span.months) },
              { label: 'Prochain anniversaire', value: next === 0 ? "Aujourd'hui" : `Dans ${days(next)}` },
            ]}
          />
        )}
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
            options={[{ value: 'diff', label: 'Entre deux dates' }, { value: 'age', label: 'Âge exact' }]}
          />
          {mode === 'diff' ? (
            <>
              <FieldGrid>
                <DateField key="s" label="Date de début" value={start} onChange={setStart} />
                <DateField key="e" label="Date de fin" value={end} onChange={setEnd} />
              </FieldGrid>
              <div>
                <CheckField label="Jours ouvrés uniquement (hors week-ends)" checked={workOnly} onChange={setWorkOnly} />
                <CheckField label="Compter aussi le jour de fin" checked={inclusive} onChange={setInclusive} />
              </div>
            </>
          ) : (
            <FieldGrid>
              <DateField key="b" label="Date de naissance" value={birth} onChange={setBirth} />
              <DateField key="a" label="Âge à la date du" value={at} onChange={setAt} />
            </FieldGrid>
          )}
        </>
      }
    >
      {result}
    </ToolFrame>
  );
}
