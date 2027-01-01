import type { MetadataRoute } from 'next';
import { getPublishedPosts, postPath } from '@/lib/blog';
import { eventPath } from '@/lib/event-types';
import { getIndexableEvents } from '@/lib/events';
import { CONTENT_UPDATED, LEGAL_PAGES, absoluteUrl } from '@/lib/site';
import { CATEGORIES, LIVE_TOOLS, isCategoryLive, toolPath } from '@/lib/tools';

export const dynamic = 'force-static';

/** Toutes les pages HTML indexables. Les images et fichiers techniques n'ont pas leur place ici. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [path: string, priority: number][] = [
    ['/', 1],
    ['/outils', 0.9],
    ...LIVE_TOOLS.map((t): [string, number] => [toolPath(t), 0.9]),
    ...CATEGORIES.filter((c) => isCategoryLive(c.slug)).map((c): [string, number] => [`/${c.slug}`, 0.7]),
    ['/evenements', 0.7],
    ['/partenaires-b2b', 0.5],
    ...getIndexableEvents().map((e): [string, number] => [eventPath(e), 0.5]),
    ...LEGAL_PAGES.filter((p) => p.live).map((p): [string, number] => [p.href, 0.5]),
  ];
  // Articles déjà parus à la date de la compilation, du plus récent au plus ancien.
  const posts = getPublishedPosts();
  return [
    ...pages.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: CONTENT_UPDATED, priority })),
    ...(posts[0] ? [{ url: absoluteUrl('/blog'), lastModified: posts[0].publishedAt, priority: 0.7 }] : []),
    ...posts.map((p) => ({ url: absoluteUrl(postPath(p)), lastModified: p.publishedAt, priority: 0.6 })),
  ];
}
