import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CONTENT_UPDATED } from '@/lib/site';
import { Breadcrumb } from './Breadcrumb';

export const legalMetadata = (title: string, description: string, path: string): Metadata =>
  pageMetadata({ title, description, path, ogSlug: 'accueil' });

export function LegalPage({ title, name, path, intro, dated = false, children }: {
  title: string; name: string; path: string; intro: string; dated?: boolean; children: React.ReactNode;
}) {
  const [y, m, d] = CONTENT_UPDATED.split('-');
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name, path }]} />
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="mt-3 text-lg leading-8 text-slate-600">{intro}</p>
      {dated && <p className="mt-3 text-sm text-slate-600">Dernière mise à jour : {d}/{m}/{y}</p>}
      <article className="prose-k mt-10">{children}</article>
    </div>
  );
}

/** Valeur légale, ou repère bien visible tant qu'elle n'est pas renseignée dans lib/site.ts. */
export function Info({ value, label }: { value: string; label: string }) {
  return value ? <>{value}</> : <mark className="rounded bg-amber-200 px-1.5 py-0.5 text-navy">[À compléter : {label}]</mark>;
}
