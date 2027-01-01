import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AffiliateBox } from '@/components/AffiliateBox';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { NewsletterBox } from '@/components/NewsletterBox';
import { PostCard } from '@/components/PostCard';
import { ToolCard } from '@/components/ToolCard';
import { REGIONS, formatDate, getPublishedPosts, postPath, postPhoto, postTools, relatedPosts, renderPost } from '@/lib/blog';
import { faqLd, pageMetadata, postLd } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/** L'export statique exige au moins une page : celle-ci n'existe qu'avant la parution du premier article. */
const WAITING = 'bientot';

export const generateStaticParams = () => {
  const posts = getPublishedPosts();
  return posts.length > 0 ? posts.map((p) => ({ slug: p.slug })) : [{ slug: WAITING }];
};

async function load({ params }: Props) {
  const { slug } = await params;
  if (slug === WAITING) return null;
  return getPublishedPosts().find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await load(props);
  if (!post) return { title: 'Article à venir', robots: { index: false } };
  const base = pageMetadata({ title: post.title, seoTitle: post.seoTitle, description: post.excerpt, path: postPath(post), ogSlug: `blog-${post.slug}` });
  return { ...base, openGraph: { ...base.openGraph, type: 'article', publishedTime: post.publishedAt } };
}

export default async function PostPage(props: Props) {
  const post = await load(props);
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Le premier article arrive très bientôt</h1>
        <p className="mt-4"><Link href="/" className="text-trust underline">Voir les calculateurs</Link></p>
      </div>
    );
  }
  const photo = postPhoto(post);
  const tools = postTools(post);
  const more = relatedPosts(post);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <Breadcrumb crumbs={[{ name: 'Accueil', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: postPath(post) }]} />
      <article>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-lg leading-8 text-slate-600">{post.excerpt}</p>
        <p className="mt-3 text-sm text-slate-600">
          Kalkulo · <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {post.readingTime} min de lecture ·{' '}
          {post.regions.map((r) => REGIONS[r]).join(', ')}
        </p>
        {photo && (
          <figure className="mt-8">
            <img
              src={photo.large}
              srcSet={`${photo.small} 640w, ${photo.large} 1280w`}
              sizes="(min-width: 768px) 736px, 100vw"
              alt={photo.alt}
              width={1280}
              height={720}
              fetchPriority="high"
              className="aspect-video w-full rounded-2xl object-cover"
            />
            <figcaption className="mt-2 text-sm text-slate-600">
              Photo : <a href={`https://unsplash.com/photos/${photo.id}`} rel="noopener noreferrer" target="_blank" className="underline">@{photo.author}, Unsplash</a>
            </figcaption>
          </figure>
        )}
        <div className="prose-k mt-10" dangerouslySetInnerHTML={{ __html: renderPost(post) }} />
        <AffiliateBox category={post.affiliateCategory} />
        <section aria-labelledby="faq" className="prose-k mt-12">
          <h2 id="faq">Questions fréquentes</h2>
          {post.faq.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}
        </section>
        <p className="mt-10 border-t border-line pt-5 text-sm leading-6 text-slate-600">
          Article d&apos;information générale, sans prise en compte de votre situation personnelle. Vérifiez les montants auprès des
          organismes officiels ou d&apos;un professionnel avant de décider.
        </p>
      </article>
      <NewsletterBox variant="inline" className="mt-10" />
      {tools.length > 0 && (
        <section aria-labelledby="outils" className="mt-14">
          <h2 id="outils" className="text-2xl font-bold tracking-tight">Faites le calcul</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {tools.map((t) => <li key={t.slug}><ToolCard tool={t} /></li>)}
          </ul>
        </section>
      )}
      {more.length > 0 && (
        <section aria-labelledby="a-lire" className="mt-14">
          <h2 id="a-lire" className="text-2xl font-bold tracking-tight">À lire aussi</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {more.map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
          </ul>
        </section>
      )}
      <JsonLd data={postLd(post, photo?.large)} />
      <JsonLd data={faqLd(post.faq)} />
    </div>
  );
}
