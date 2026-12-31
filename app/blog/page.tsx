import type { Metadata } from 'next';
import { Breadcrumb } from '@/components/Breadcrumb';
import { PostCard } from '@/components/PostCard';
import { getPublishedPosts } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';
import { FEED_PATH } from '@/lib/site';

const description =
  'Salaire net, crédit immobilier, TVA, épargne : des guides chiffrés pour la France, la Suisse et le Québec, avec des exemples à refaire dans nos calculateurs.';

export const metadata: Metadata = {
  ...pageMetadata({ title: 'Blog : guides salaire, crédit et épargne', description, path: '/blog', ogSlug: 'accueil' }),
  // Page vide avant la parution du premier article : rien à indexer.
  ...(getPublishedPosts().length === 0 && { robots: { index: false } }),
};

export default function BlogPage() {
  const posts = getPublishedPosts();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Blog & Guides', path: '/blog' }]} />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Le blog Kalkulo</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{description}</p>
      <p className="mt-3"><a href={FEED_PATH} className="text-sm font-medium text-trust underline">Suivre par flux RSS</a></p>
      {posts.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
        </ul>
      ) : (
        <p className="mt-8 text-slate-700">Le premier article arrive très bientôt.</p>
      )}
    </div>
  );
}
