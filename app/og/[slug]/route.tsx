import { ImageResponse } from 'next/og';
import { getPublishedPosts } from '@/lib/blog';
import { LIVE_TOOLS } from '@/lib/tools';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () =>
  ['accueil', ...LIVE_TOOLS.map((t) => t.slug), ...getPublishedPosts().map((p) => `blog-${p.slug}`)].map((slug) => ({ slug: `${slug}.png` }));

/** Image de partage 1200 × 630, générée à la compilation. L'extension permet à l'hébergeur d'envoyer le bon type. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = LIVE_TOOLS.find((t) => `${t.slug}.png` === slug);
  const post = getPublishedPosts().find((p) => `blog-${p.slug}.png` === slug);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0f172a', color: '#fff', padding: 72 }}>
        <div style={{ display: 'flex', fontSize: 40 }}>Kalkulo</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: post ? 56 : 76, lineHeight: 1.1 }}>{post?.title ?? tool?.name ?? 'De meilleures décisions en 10 secondes.'}</div>
          <div style={{ fontSize: 34, lineHeight: 1.4, color: '#cbd5e1', marginTop: 24 }}>
            {post ? `Blog · ${post.category}` : tool?.tagline ?? 'Calculateurs gratuits pour la France, la Suisse et le Québec.'}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 30, color: '#34d399' }}>Gratuit, instantané et sans inscription</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
