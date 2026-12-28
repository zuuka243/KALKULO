'use client';

import { useState } from 'react';
import type { CompoundYear } from '@/lib/calc/compound';
import { formatMoney, formatNumber, type Currency } from '@/lib/format';

/** Arrondit le haut de l'axe à 1, 2, 2,5 ou 5 × 10ⁿ. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5, 10].find((s) => s * power >= value) ?? 10) * power;
}

export function compact(n: number): string {
  const [divisor, suffix] = n >= 1e9 ? [1e9, 'Md'] : n >= 1e6 ? [1e6, 'M'] : n >= 1e4 ? [1e3, 'k'] : [1, ''];
  const v = n / divisor;
  return `${formatNumber(v, Number.isInteger(v) ? 0 : v * 10 === Math.round(v * 10) ? 1 : 2)}${suffix && `\u00a0${suffix}`}`;
}

const SERIES = [
  { key: 'contributed', label: 'Capital versé', color: 'bg-blue-600' },
  { key: 'interest', label: 'Intérêts gagnés', color: 'bg-action' },
] as const;

export function GrowthChart({ rows, currency }: { rows: CompoundYear[]; currency: Currency }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const last = rows[rows.length - 1];
  if (!last) return null;
  const active = rows.find((r) => r.year === hovered) ?? last;
  const max = niceMax(last.total);
  const labelStep = Math.max(1, Math.ceil(rows.length / 6));

  return (
    <figure className="mb-6">
      <figcaption className="text-base font-semibold">Évolution de votre capital</figcaption>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-700">
        <div className="font-semibold text-navy">
          <dt className="inline">Année {active.year} : </dt>
          <dd className="inline">{formatMoney(active.total, currency, 0)}</dd>
        </div>
        {SERIES.map((s) => (
          <div key={s.key} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-3 rounded-sm ${s.color}`} />
            <dt>{s.label}</dt>
            <dd className="font-semibold text-navy">{formatMoney(active[s.key], currency, 0)}</dd>
          </div>
        ))}
      </dl>

      <div
        role="img"
        aria-label={`Graphique en barres sur ${rows.length} ans. Capital final : ${formatMoney(last.total, currency, 0)}, dont ${formatMoney(last.interest, currency, 0)} d'intérêts.`}
        className="mt-5 grid grid-cols-[auto_1fr] gap-x-2"
      >
        <div className="relative h-56 w-12 text-right text-xs text-slate-600">
          {[1, 0.5, 0].map((t) => (
            <span key={t} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${t * 100}%` }}>{compact(max * t)}</span>
          ))}
        </div>
        <div className="relative h-56" onPointerLeave={() => setHovered(null)}>
          {[1, 0.5, 0].map((t) => (
            <span key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${t * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex">
            {rows.map((r) => (
              <div
                key={r.year}
                onPointerEnter={() => setHovered(r.year)}
                onPointerDown={() => setHovered(r.year)}
                className={`flex h-full min-w-0 flex-1 items-end justify-center px-px ${r.year === hovered ? 'bg-slate-100' : ''}`}
              >
                <div className="flex w-full max-w-8 flex-col gap-0.5" style={{ height: `${(r.total / max) * 100}%` }}>
                  <div className={`min-h-0 rounded-t ${SERIES[1].color}`} style={{ flex: `${Math.max(r.interest, 0)} 0 0` }} />
                  <div className={`min-h-0 ${SERIES[0].color}`} style={{ flex: `${r.contributed} 0 0` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex text-xs text-slate-600">
          {rows.map((r) => (
            <span key={r.year} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
              {(r.year === 1 || r.year % labelStep === 0) && r.year}
            </span>
          ))}
        </div>
        <p className="col-start-2 mt-1 text-center text-xs text-slate-600">Années</p>
      </div>

      <details className="mt-3">
        <summary className="py-2 text-sm font-semibold text-trust">Voir les chiffres année par année</summary>
        <div className="max-h-80 overflow-auto" tabIndex={0} role="region" aria-label="Chiffres année par année">
          <table className="w-full text-right text-sm">
            <thead className="sticky top-0 bg-white text-slate-600">
              <tr>
                <th scope="col" className="py-2 text-left font-medium">Année</th>
                <th scope="col" className="px-2 py-2 font-medium">Versé</th>
                <th scope="col" className="px-2 py-2 font-medium">Intérêts</th>
                <th scope="col" className="py-2 pl-2 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-t border-line whitespace-nowrap">
                  <th scope="row" className="py-2 text-left font-medium">{r.year}</th>
                  {[r.contributed, r.interest, r.total].map((n, i) => (
                    <td key={i} className="px-2 py-2 last:pr-0">{formatNumber(n, 0, currency === 'CHF')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
