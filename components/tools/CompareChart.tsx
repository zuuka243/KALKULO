'use client';

import { useState } from 'react';
import type { RentOrBuyYear } from '@/lib/calc/rent-or-buy';
import { formatMoney, formatNumber, type Currency } from '@/lib/format';
import { compact, niceMax } from './GrowthChart';

const SERIES = [
  { key: 'owner', label: 'Achat', color: '#2563eb', dash: undefined },
  { key: 'tenant', label: 'Location', color: '#059669', dash: '6 5' },
] as const;

/** Deux courbes : patrimoine en achetant et en louant. Le trait pointillé double la couleur. */
export function CompareChart({ rows, breakEven, currency }: { rows: RentOrBuyYear[]; breakEven: number | null; currency: Currency }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const last = rows[rows.length - 1];
  if (!last) return null;
  const active = rows.find((r) => r.year === (hovered ?? breakEven)) ?? last;
  const values = rows.flatMap((r) => [r.owner, r.tenant]);
  const max = niceMax(Math.max(...values));
  const lowest = Math.min(...values);
  const min = lowest < 0 ? -niceMax(-lowest) : 0;
  const y = (v: number) => ((max - v) / (max - min)) * 100;
  const x = (year: number) => ((year - 0.5) / rows.length) * 100;
  const ticks = min < 0 ? [max, 0, min] : [max, max / 2, 0];

  return (
    <figure className="mb-6">
      <figcaption className="text-base font-semibold">Patrimoine selon le choix, année par année</figcaption>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-700">
        <div className="font-semibold text-navy"><dt className="sr-only">Année affichée</dt><dd>Année {active.year}</dd></div>
        {SERIES.map((s) => (
          <div key={s.key} className="flex items-center gap-2">
            <svg aria-hidden="true" width="22" height="4"><line x1="0" x2="22" y1="2" y2="2" stroke={s.color} strokeWidth="3" strokeDasharray={s.dash} /></svg>
            <dt>{s.label}</dt>
            <dd className="font-semibold text-navy">{formatMoney(active[s.key], currency, 0)}</dd>
          </div>
        ))}
      </dl>
      <div
        role="img"
        aria-label={`Graphique en courbes sur ${rows.length} ans. ${breakEven ? `L'achat passe devant la location la ${breakEven}e année.` : "L'achat ne passe pas devant la location."}`}
        className="mt-5 grid grid-cols-[auto_1fr] gap-x-2"
      >
        <div className="relative h-56 w-12 text-right text-xs text-slate-600">
          {ticks.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${y(t)}%` }}>{t < 0 ? `-${compact(-t)}` : compact(t)}</span>)}
        </div>
        <div className="relative h-56" onPointerLeave={() => setHovered(null)}>
          {ticks.map((t) => <span key={t} className="absolute inset-x-0 border-t border-line" style={{ top: `${y(t)}%` }} />)}
          <span className="absolute inset-y-0 border-l border-dashed border-slate-400" style={{ left: `${x(active.year)}%` }} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {SERIES.map((s) => (
              <polyline
                key={s.key}
                points={rows.map((r) => `${x(r.year).toFixed(2)},${y(r[s.key]).toFixed(2)}`).join(' ')}
                fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash} strokeLinejoin="round" vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {SERIES.map((s) => (
            <span key={s.key} className="absolute size-3 -translate-1/2 rounded-full ring-2 ring-white" style={{ left: `${x(active.year)}%`, top: `${y(active[s.key])}%`, background: s.color }} />
          ))}
          <div className="absolute inset-0 flex">
            {rows.map((r) => <div key={r.year} className="h-full flex-1" onPointerEnter={() => setHovered(r.year)} onPointerDown={() => setHovered(r.year)} />)}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex text-xs text-slate-600">
          {rows.map((r) => <span key={r.year} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">{(r.year === 1 || r.year % 5 === 0) && r.year}</span>)}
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
                <th scope="col" className="px-2 py-2 font-medium">Achat</th>
                <th scope="col" className="py-2 pl-2 font-medium">Location</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-t border-line whitespace-nowrap">
                  <th scope="row" className="py-2 text-left font-medium">{r.year}</th>
                  <td className="px-2 py-2">{formatNumber(r.owner, 0, currency === 'CHF')}</td>
                  <td className="py-2 pl-2">{formatNumber(r.tenant, 0, currency === 'CHF')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
