import type { Metadata } from 'next';
import { CommandSearch } from '@/components/CommandSearch';
import { ToolCard } from '@/components/ToolCard';
import { Flag, type FlagCode } from '@/components/ui/Flag';
import { formatHours, lifeCost } from '@/lib/calc/lifetime';
import { computeLoan } from '@/lib/calc/loan';
import { computeFrance, computeQuebec, computeSwiss } from '@/lib/calc/salary';
import { formatMoney } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { LIVE_TOOLS } from '@/lib/tools';

export const metadata: Metadata = {
  ...pageMetadata({ title: 'Kalkulo : calculateurs et simulateurs gratuits', description: SITE.description, path: '/', ogSlug: 'accueil' }),
  title: { absolute: 'Kalkulo : calculateurs et simulateurs gratuits, sans inscription' },
};

/** Largeur des cartes dans la grille Bento de 4 colonnes ; 1 colonne par défaut. */
const SPAN: Record<string, string> = {
  'salaire-brut-net': 'sm:col-span-2 lg:row-span-2',
  'pret-immobilier': 'sm:col-span-2',
  'mot-de-passe': 'sm:col-span-2',
  'cout-en-heures-de-vie': 'sm:col-span-2',
};

export default function HomePage() {
  return (
    <>
      <section className="mx-auto max-w-2xl px-4 pt-16 pb-14 text-center sm:pt-24 sm:pb-20">
        <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">Le bon calcul, tout de suite.</h1>
        <p className="mx-auto mt-5 mb-9 max-w-xl text-lg leading-8 text-pretty text-slate-600">
          Salaire net, crédit, épargne, taxes : des calculateurs gratuits et sans inscription pour la France, la Suisse et le
          Québec.
        </p>
        <CommandSearch />
      </section>

      <section id="outils" className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-bold tracking-tight">Les {LIVE_TOOLS.length} outils</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LIVE_TOOLS.map((t) => (
            <li key={t.slug} className={SPAN[t.slug]}>
              <ToolCard tool={t} large={t.slug === 'salaire-brut-net'} dark={t.slug === 'cout-en-heures-de-vie'}>
                {PREVIEWS[t.slug]}
              </ToolCard>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-20 grid max-w-6xl gap-10 px-4 md:grid-cols-3">
        <Point title="Vos chiffres restent chez vous">
          Chaque calcul s&apos;exécute dans votre navigateur. Les montants que vous saisissez ne sont pas envoyés à nos serveurs.
        </Point>
        <Point title="Des barèmes locaux">
          AVS et LPP en Suisse, RRQ, TPS et TVQ au Québec, prélèvement à la source en France : chaque pays a ses propres règles.
        </Point>
        <Point title="Des formules expliquées">
          Sous chaque outil, vous trouvez la méthode de calcul, des exemples chiffrés et les limites de l&apos;estimation.
        </Point>
      </section>
    </>
  );
}

function Point({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-2 leading-7 text-slate-600">{children}</p>
    </div>
  );
}

// Aperçus calculés par les mêmes moteurs que les outils : ils suivent les barèmes.
const SALARIES: { flag: FlagCode; gross: string; net: string }[] = [
  { flag: 'FR', gross: `${formatMoney(3000, 'EUR', 0)} par mois`, net: `${formatMoney(computeFrance(36_000, 'non-cadre', 0).netBeforeTax / 12, 'EUR', 0)} net` },
  { flag: 'CH', gross: `${formatMoney(7000, 'CHF', 0)} par mois`, net: `${formatMoney(computeSwiss(84_000, '35-44').net / 12, 'CHF', 0)} net` },
  { flag: 'QC', gross: `${formatMoney(65_000, 'CAD', 0)} par an`, net: `${formatMoney(computeQuebec(65_000).netAnnual, 'CAD', 0)} net` },
];
const loan = computeLoan({ principal: 250_000, annualRate: 0.035, years: 20, insuranceRate: 0.0034, compounding: 'monthly' });
const phone = lifeCost(1200, 2000, 'month', 35);

const PREVIEWS: Record<string, React.ReactNode> = {
  'salaire-brut-net': (
    <span className="block divide-y divide-line border-t border-line">
      {SALARIES.map((s) => (
        <span key={s.flag} className="flex items-center gap-3 py-3">
          <Flag code={s.flag} />
          <span className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-600">{s.gross}</span>
            <span className="text-lg font-semibold">{s.net}</span>
          </span>
        </span>
      ))}
    </span>
  ),
  'pret-immobilier': (
    <span className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-3">
      <span className="text-sm text-slate-600">{formatMoney(250_000, 'EUR', 0)} sur 20 ans à 3,5 %</span>
      <span className="text-lg font-semibold">{formatMoney(loan.totalMonthly, 'EUR', 0)} par mois</span>
    </span>
  ),
  'cout-en-heures-de-vie': phone && (
    <span className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-slate-800 pt-3">
      <span className="text-sm text-slate-300">
        {formatMoney(1200, 'EUR', 0)} avec {formatMoney(2000, 'EUR', 0)} net par mois
      </span>
      <span className="text-2xl font-extrabold">{formatHours(phone.hours)} de travail</span>
    </span>
  ),
};
