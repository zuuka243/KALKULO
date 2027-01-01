'use client';

import { Children } from 'react';
import { usePathname } from 'next/navigation';
import type { AdRegion } from '@/lib/sponsor-ads';
import { AdSlot } from '../AdSlot';
import { SponsoredSlot } from '../SponsoredSlot';
import { ShareResultBar, type ShareResultBarProps } from '../ShareResultBar';
import { SplitGauge, type GaugePart } from './gauges';

export interface Stat {
  label: string;
  value: string;
}

/**
 * Carte sombre « ticket » (chiffre, jauge, partage) et, si `children` est
 * fourni, carte claire de détails. À placer directement dans ToolFrame.
 * `split`, `stats` et `imageRows` alimentent aussi l'image PNG à télécharger.
 */
export function ResultPanel({ title, value, note, split, gauge, stats, imageRows = stats, children, valueClassName, regions, ...actions }: {
  title: string;
  value: string;
  note?: string;
  /** Répartition d'un total, affichée en jauge. */
  split?: GaugePart[];
  /** Autre jauge, à la place de `split`. */
  gauge?: React.ReactNode;
  stats?: Stat[];
  imageRows?: Stat[];
  children?: React.ReactNode;
  valueClassName?: string;
  /** Pays choisi par le visiteur : il sélectionne l'annonce sponsorisée. */
  regions?: AdRegion[];
} & ShareResultBarProps) {
  const image = actions.bareCopy || value === '—' ? undefined : { title, value, note, split, rows: imageRows };
  const toolSlug = usePathname().split('/').filter(Boolean).at(-1) ?? '';
  return (
    <>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <SponsoredSlot toolSlug={toolSlug} regions={regions} />
        <section aria-label="Résultat" className="ticket rounded-2xl border border-slate-800 bg-navy text-white shadow-ticket lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-x-hidden lg:overflow-y-auto">
          <div className="p-5 sm:p-6">
            <div aria-live="polite" aria-atomic="true">
              <h2 className="text-sm font-medium text-slate-300">{title}</h2>
              <p className={`mt-2 font-extrabold tracking-tight ${valueClassName ?? 'text-4xl break-words'}`}>{value}</p>
            </div>
            {note && <p className="mt-2 text-sm leading-6 text-slate-300">{note}</p>}
            {(split || gauge) && <div className="mt-5">{split ? <SplitGauge parts={split} /> : gauge}</div>}
            {stats && (
              <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-slate-800 pt-4">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt className="text-sm text-slate-400">{s.label}</dt>
                    <dd className="mt-0.5 font-semibold break-words">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div aria-hidden="true" className="relative mx-5 border-t print:hidden border-dashed border-slate-700">
            <span className="absolute -top-2.5 -left-[1.9rem] size-5 rounded-full bg-canvas" />
            <span className="absolute -top-2.5 -right-[1.9rem] size-5 rounded-full bg-canvas" />
          </div>
          <div className="p-5 sm:p-6 print:hidden">
            <ShareResultBar {...actions} image={image} />
            <p className="mt-1 text-center text-xs text-slate-400">Calculé sur monkalkulo.com</p>
          </div>
        </section>
      </div>
      {/* 32 px de marge avec la grille : jamais collé aux boutons. */}
      <AdSlot placement="result" className="my-2 min-w-0 lg:col-span-2 lg:row-start-3" />
      {Children.toArray(children).length > 0 && (
        <div className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-6 lg:col-start-1 [&>*:last-child]:mb-0">{children}</div>
      )}
    </>
  );
}

export interface BreakdownRow {
  label: string;
  value: string;
  rate?: string;
  strong?: boolean;
}

export function Breakdown({ caption, rows }: { caption: string; rows: BreakdownRow[] }) {
  return (
    <table className="mb-6 w-full text-sm">
      <caption className="mb-2 text-left text-base font-semibold">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className={`border-t border-line ${r.strong ? 'font-semibold text-navy' : 'text-slate-700'}`}>
            <th scope="row" className="py-2.5 pr-3 text-left font-[inherit]">
              {r.label}
              {r.rate && <span className="ml-2 font-normal whitespace-nowrap text-slate-500">{r.rate}</span>}
            </th>
            <td className="py-2.5 text-right whitespace-nowrap">{r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
