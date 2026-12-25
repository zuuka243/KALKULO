import type { Metadata } from 'next';
import { SITE, absoluteUrl } from './site';
import { getCategory, toolPath, type Tool } from './tools';

export interface Faq {
  question: string;
  answer: string;
}

export interface Crumb {
  name: string;
  path: string;
}

export function pageMetadata(o: { title: string; description: string; path: string; ogSlug: string }): Metadata {
  const image = { url: `/og/${o.ogSlug}.png`, width: 1200, height: 630, alt: o.title };
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical: absoluteUrl(o.path) },
    openGraph: { type: 'website', siteName: SITE.name, title: o.title, description: o.description, url: absoluteUrl(o.path), locale: 'fr_FR', alternateLocale: ['fr_CH', 'fr_CA', 'fr_BE'], images: [image] },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: [image.url] },
  };
}

export const toolMetadata = (tool: Tool): Metadata =>
  pageMetadata({ title: tool.metaTitle, description: tool.metaDescription, path: toolPath(tool), ogSlug: tool.slug });

export const breadcrumbLd = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
});

export const faqLd = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

export const toolLd = (tool: Tool) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: tool.name,
  description: tool.metaDescription,
  url: absoluteUrl(toolPath(tool)),
  applicationCategory:
    tool.category === 'finance' ? 'FinanceApplication' : tool.category === 'sante' ? 'HealthApplication' : 'UtilitiesApplication',
  applicationSubCategory: getCategory(tool.category).name,
  operatingSystem: 'Web',
  inLanguage: 'fr',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  publisher: { '@type': 'Organization', name: SITE.publisher },
});
