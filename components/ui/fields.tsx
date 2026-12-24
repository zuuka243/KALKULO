'use client';

import { useId, useState } from 'react';
import { formatNumber, parseAmount } from '@/lib/format';
import { Flag, type FlagCode } from './Flag';

const LABEL = 'mb-1.5 block text-sm font-medium text-navy';
const CONTROL = 'h-12 w-full rounded-lg border border-slate-400 bg-white px-3 text-lg text-navy';

export interface NumberState {
  text: string;
  value: number;
  max: number;
  tooHigh: boolean;
  setText: (text: string) => void;
}

/** État d'un champ numérique : texte libre et valeur bornée pour le calcul. */
export function useNumber(initial: string, max = 1e9): NumberState {
  const [text, setText] = useState(initial);
  const raw = parseAmount(text);
  return { text, setText, max, value: Math.min(raw, max), tooHigh: raw > max };
}

export interface SliderRange {
  min?: number;
  max: number;
  step: number;
}

/** Curseur stylé dans globals.css ; `--fill` colore la partie parcourue. */
function Slider({ value, min = 0, max, step, onChange, ...rest }: SliderRange & {
  value: number; onChange: (v: number) => void;
} & Omit<React.ComponentProps<'input'>, 'value' | 'min' | 'max' | 'step' | 'onChange' | 'type' | 'className' | 'style'>) {
  const shown = Math.min(Math.max(value, min), max);
  return (
    <input
      {...rest}
      type="range"
      min={min}
      max={max}
      step={step}
      value={shown}
      onChange={(e) => onChange(Number(e.target.value))}
      className="slider"
      style={{ '--fill': (shown - min) / (max - min) } as React.CSSProperties}
    />
  );
}

/** Avec `slider`, le champ et son curseur restent synchronisés dans les deux sens. */
export function NumberField({ label, state, unit, hint, slider }: {
  label: string; state: NumberState; unit?: string; hint?: string; slider?: SliderRange;
}) {
  const id = useId();
  const note = state.tooHigh ? `Le calcul est limité à ${formatNumber(state.max)}${unit ? ` ${unit}` : ''}.` : hint;

  const tidy = () => {
    if (!state.text.trim()) return;
    const decimals = (String(parseAmount(state.text)).split('.')[1] ?? '').length;
    state.setText(formatNumber(parseAmount(state.text), Math.min(decimals, 4)));
  };

  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={state.text}
          onChange={(e) => state.setText(e.target.value)}
          onBlur={tidy}
          aria-describedby={note ? `${id}-note` : undefined}
          aria-invalid={state.tooHigh || undefined}
          className={`${CONTROL} ${unit ? 'pr-20' : ''}`}
        />
        {unit && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-600">{unit}</span>}
      </div>
      {slider && (
        <Slider
          {...slider}
          value={state.value}
          onChange={(v) => state.setText(formatNumber(v, (String(slider.step).split('.')[1] ?? '').length))}
          aria-label={`${label}, curseur`}
          aria-valuetext={`${state.text || '0'}${unit ? ` ${unit}` : ''}`}
        />
      )}
      {note && <p id={`${id}-note`} className={`${slider ? '' : 'mt-1.5'} text-sm ${state.tooHigh ? 'text-red-700' : 'text-slate-600'}`}>{note}</p>}
    </div>
  );
}

type Option<T extends string> = { value: T; label: string; flag?: FlagCode };

export function SelectField<T extends string>({ label, value, onChange, options, hint }: {
  label: string; value: T; onChange: (v: T) => void; options: Option<T>[]; hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} aria-describedby={hint ? `${id}-note` : undefined} className={CONTROL}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p id={`${id}-note`} className="mt-1.5 text-sm text-slate-600">{hint}</p>}
    </div>
  );
}

/** Choix exclusif en pilules, avec drapeau pour les pays (boutons radio natifs). */
export function Segmented<T extends string>({ label, value, onChange, options, hideLabel = false }: {
  label: string; value: T; onChange: (v: T) => void; options: Option<T>[]; hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : LABEL}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-3 text-center text-sm font-medium whitespace-nowrap text-slate-700 transition-colors duration-150 hover:border-slate-400 has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-trust"
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.flag && <Flag code={o.flag} />}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function RangeField({ label, value, onChange, min = 0, max, step, display, hint }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max: number; step: number; display: string; hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={LABEL}>{label}</label>
        <output htmlFor={id} className="text-lg font-semibold">{display}</output>
      </div>
      <Slider id={id} min={min} max={max} step={step} value={value} onChange={onChange} aria-valuetext={display} />
      {hint && <p className="text-sm text-slate-600">{hint}</p>}
    </div>
  );
}

export function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-trust" />
      {label}
    </label>
  );
}

export function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

export function TextField({ label, value, onChange, hint, maxLength }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; maxLength?: number;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input id={id} type="text" autoComplete="off" maxLength={maxLength} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-note` : undefined} className={CONTROL} />
      {hint && <p id={`${id}-note`} className="mt-1.5 text-sm text-slate-600">{hint}</p>}
    </div>
  );
}

export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input id={id} type="date" min="1000-01-01" max="9999-12-31" value={value} onChange={(e) => onChange(e.target.value)} className={`${CONTROL} min-w-0 appearance-none`} />
    </div>
  );
}
