import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ToolCard } from '@/components/ToolCard';
import { pageMetadata } from '@/lib/seo';
import { CATEGORIES, TOOLS, isCategoryLive } from '@/lib/tools';

type Props = { params: Promise<{ categorie: string }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  CATEGORIES.filter((c) => isCategoryLive(c.slug)).map((c) => ({ categorie: c.slug }));

async function load({ params }: Props) {
  const { categorie } = await params;
  return CATEGORIES.find((c) => c.slug === categorie && isCategoryLive(c.slug)) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await load(props);
  return pageMetadata({ title: c.title, description: c.description, path: `/${c.slug}`, ogSlug: 'accueil' });
}

export default async function CategoryPage(props: Props) {
  const c = await load(props);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: c.name, path: `/${c.slug}` }]} />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">{c.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{c.description}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {TOOLS.filter((t) => t.category === c.slug).map((t) => (
          <li key={t.slug}><ToolCard tool={t} /></li>
        ))}
      </ul>
    </div>
  );
}
