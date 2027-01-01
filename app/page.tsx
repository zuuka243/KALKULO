import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Globe, Lock, Sigma, type LucideIcon } from 'lucide-react';
import { CommandSearch } from '@/components/CommandSearch';
import { HeroSimulator } from '@/components/HeroSimulator';
import { NewsletterBox } from '@/components/NewsletterBox';
import { PostCard } from '@/components/PostCard';
import { ToolCard } from '@/components/ToolCard';
import { getPillarPosts } from '@/lib/blog';
import { TOOL_EXAMPLES } from '@/lib/examples';
import { NEWSLETTER } from '@/lib/newsletter';
import { pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { HOME_TOOLS, LIVE_TOOLS } from '@/lib/tools';

export const metadata: Metadata = {
  ...pageMetadata({ title: 'Kalkulo : calculateurs et simulateurs gratuits', description: SITE.description, path: '/', ogSlug: 'accueil' }),
  title: { absolute: 'Kalkulo : calculateurs et simulateurs gratuits, sans inscription' },
};

const BADGES = ['100\u00a0% Gratuit & Sans compte', 'Calculs locaux (Zéro donnée envoyée)', 'Barèmes France, Suisse & Québec'];

export default function HomePage() {
  const count = LIVE_TOOLS.length;
  const guides = getPillarPosts();
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
        <div>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl">
            Prenez de meilleures décisions financières et quotidiennes en 10 secondes.
          </h1>
          <p className="mt-5 text-lg leading-8 text-pretty text-slate-600">
            {count} calculateurs et simulateurs gratuits, sans inscription et 100&nbsp;% confidentiels (vos chiffres restent dans votre
            navigateur), adaptés aux règles officielles de la France, de la Suisse et du Québec.
          </p>
          <div className="mt-7"><CommandSearch /></div>
          <Link href="/outils" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action px-6 font-semibold text-navy transition-colors duration-150 hover:bg-action-hover sm:w-auto">
            Explorer les {count} outils <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-700">
            {BADGES.map((b) => (
              <li key={b} className="flex items-center gap-1.5"><Check aria-hidden="true" className="size-4 shrink-0 text-emerald-700" />{b}</li>
            ))}
          </ul>
        </div>
        <HeroSimulator />
      </section>

      <section id="outils" className="mx-auto max-w-6xl scroll-mt-20 px-4">
        <h2 className="text-2xl font-bold tracking-tight">Les outils essentiels</h2>
        <p className="mt-2 text-slate-600">Salaire, crédit, pourcentage, TVA : commencez par les calculs du quotidien.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_TOOLS.map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t}><span className="block border-t border-line pt-3 text-sm leading-6 text-slate-700">{TOOL_EXAMPLES[t.slug]}</span></ToolCard>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link href="/outils" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy px-6 font-semibold text-white transition-colors duration-150 hover:bg-slate-800 sm:w-auto">
            Voir tous nos outils <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4">
        <h2 className="text-2xl font-bold tracking-tight">Pourquoi utiliser MonKalkulo ?</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          <Pillar icon={Lock} title="Vos chiffres restent dans votre navigateur">
            Chaque calcul s&apos;exécute sur votre appareil. Vos salaires, vos crédits et vos projets ne sont ni envoyés à nos serveurs, ni
            enregistrés dans une base de données.
          </Pillar>
          <Pillar icon={Globe} title="Des barèmes locaux à jour">
            AVS et impôt à la source en Suisse, RRQ et RQAP au Québec, règle des 35 % en France : chaque pays garde ses propres règles, avec
            les barèmes 2027.
          </Pillar>
          <Pillar icon={Sigma} title="Des formules transparentes">
            Sous chaque outil, vous trouvez la formule, des exemples chiffrés, des tableaux et les limites de l&apos;estimation. Vous pouvez
            tout vérifier.
          </Pillar>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Derniers guides du Blog</h2>
            <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 font-semibold text-trust hover:underline">Tous les guides <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {guides.map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
          </ul>
        </section>
      )}

      {NEWSLETTER && (
        <div className="mx-auto mt-20 max-w-6xl px-4"><NewsletterBox variant="card" /></div>
      )}
    </>
  );
}

function Pillar({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div>
      <Icon aria-hidden="true" className="size-6 text-trust" />
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-2 leading-7 text-slate-600">{children}</p>
    </div>
  );
}
