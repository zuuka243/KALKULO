const TONES = { green: 'bg-action', blue: 'bg-gauge-blue', amber: 'bg-gauge-amber' } as const;

export interface GaugePart {
  label: string;
  value: number;
  display: string;
  tone: keyof typeof TONES;
}

/** Répartition d'un total. La légende porte les valeurs : la couleur n'est jamais seule. */
export function SplitGauge({ parts }: { parts: GaugePart[] }) {
  const shown = parts.filter((p) => p.value > 0);
  return (
    <div>
      <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-slate-800">
        {shown.map((p) => <span key={p.label} className={`min-w-1 ${TONES[p.tone]}`} style={{ flex: `${p.value} 0 0` }} />)}
      </div>
      <dl className="mt-3 space-y-1.5 text-sm">
        {parts.map((p) => (
          <div key={p.label} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${TONES[p.tone]}`} />
            <dt className="text-slate-300">{p.label}</dt>
            <dd className="ml-auto text-right font-semibold">{p.display}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Avancement vers un maximum (0 à 1). */
export function Meter({ label, display, ratio, over = false }: { label: string; display: string; ratio: number; over?: boolean }) {
  const percent = Math.min(100, Math.max(0, ratio * 100));
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-3 text-sm">
        <span className="text-slate-300">{label}</span>
        <span className={`font-semibold ${over ? 'text-red-300' : ''}`}>{display}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} aria-valuetext={display} className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full transition-[width] duration-150 ${over ? 'bg-red-500' : 'bg-action'}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
