import { getPublishedPosts, postPath } from '@/lib/blog';
import { FEED_PATH, SITE, absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Flux RSS des articles parus, régénéré à chaque compilation. */
export function GET() {
  const items = getPublishedPosts().map((p) => {
    const url = escape(absoluteUrl(postPath(p)));
    return `<item><title>${escape(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><category>${escape(p.category)}</category><description>${escape(p.excerpt)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Blog Kalkulo</title><link>${absoluteUrl('/blog')}</link><description>${escape(SITE.description)}</description><language>fr</language><atom:link href="${SITE.url}${FEED_PATH}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
