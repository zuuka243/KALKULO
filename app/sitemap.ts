import type { MetadataRoute } from 'next';
import { CONTENT_UPDATED, LEGAL_PAGES, absoluteUrl } from '@/lib/site';
import { CATEGORIES, LIVE_TOOLS, isCategoryLive, toolPath } from '@/lib/tools';

export const dynamic = 'force-static';

/** Toutes les pages HTML indexables. Les images et fichiers techniques n'ont pas leur place ici. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [path: string, priority: number][] = [
    ['/', 1],
    ...LIVE_TOOLS.map((t): [string, number] => [toolPath(t), 0.9]),
    ...CATEGORIES.filter((c) => isCategoryLive(c.slug)).map((c): [string, number] => [`/${c.slug}`, 0.7]),
    ...LEGAL_PAGES.filter((p) => p.live).map((p): [string, number] => [p.href, 0.5]),
  ];
  return pages.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: CONTENT_UPDATED, priority }));
}
