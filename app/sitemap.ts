import type { MetadataRoute } from 'next';
import { CONTENT_UPDATED, LEGAL_PAGES, absoluteUrl } from '@/lib/site';
import { CATEGORIES, LIVE_TOOLS, isCategoryLive, toolPath } from '@/lib/tools';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    ...CATEGORIES.filter((c) => isCategoryLive(c.slug)).map((c) => `/${c.slug}`),
    ...LIVE_TOOLS.map(toolPath),
    ...LEGAL_PAGES.filter((p) => p.live).map((p) => p.href),
  ].map((path) => ({ url: absoluteUrl(path), lastModified: CONTENT_UPDATED }));
}
