import type { Metadata } from 'next';
import type { Post } from './blog';
import { COMPANY_INFO } from './company';
import { FEED_PATH, SITE, absoluteUrl } from './site';
import { LIVE_TOOLS, getCategory, toolPath, type Tool } from './tools';

export interface Faq {
  question: string;
  answer: string;
}

export interface Crumb {
  name: string;
  path: string;
}

/** `seoTitle` : titre court pour Google ; `title` reste celui des cartes de partage. */
export function pageMetadata(o: { title: string; seoTitle?: string; description: string; path: string; ogSlug: string }): Metadata {
  const image = { url: `/og/${o.ogSlug}.png`, width: 1200, height: 630, alt: o.title };
  return {
    title: o.seoTitle ?? o.title,
    description: o.description,
    alternates: { canonical: absoluteUrl(o.path), types: { 'application/rss+xml': [{ url: `${SITE.url}${FEED_PATH}`, title: 'Blog Kalkulo' }] } },
    openGraph: { type: 'website', siteName: SITE.name, title: o.title, description: o.description, url: absoluteUrl(o.path), locale: 'fr_FR', alternateLocale: ['fr_CH', 'fr_CA', 'fr_BE'], images: [image] },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: [image.url] },
  };
}

export const toolMetadata = (tool: Tool): Metadata =>
  pageMetadata({ title: tool.metaTitle, description: tool.metaDescription, path: toolPath(tool), ogSlug: tool.slug });

/** Renvoie à la fiche complète (organizationLd), présente sur chaque page. */
export const publisherRef = {
  '@type': 'Organization',
  '@id': `${COMPANY_INFO.domain}/#organization`,
  name: COMPANY_INFO.legalName,
};

export const organizationLd = {
  '@context': 'https://schema.org',
  ...publisherRef,
  alternateName: COMPANY_INFO.acronym,
  legalName: COMPANY_INFO.legalName,
  url: COMPANY_INFO.domain,
  description: COMPANY_INFO.businessScope,
  brand: { '@type': 'Brand', name: COMPANY_INFO.brandName },
  foundingDate: '2022-09-28',
  taxID: COMPANY_INFO.taxId,
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'RCCM', value: COMPANY_INFO.rccm },
    { '@type': 'PropertyValue', propertyID: 'ID NAT', value: COMPANY_INFO.idNat },
  ],
  founder: { '@type': 'Person', name: COMPANY_INFO.director },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '3A, Avenue Transversal, Commune de Ngaliema',
    addressLocality: COMPANY_INFO.city,
    addressCountry: 'CD',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: COMPANY_INFO.email,
    telephone: COMPANY_INFO.phone,
    availableLanguage: 'fr',
  },
};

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

export const postLd = (post: Post, photo?: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.excerpt,
  url: absoluteUrl(`/blog/${post.slug}`),
  mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  image: [...(photo ? [`${SITE.url}${photo}`] : []), `${SITE.url}/og/blog-${post.slug}.png`],
  datePublished: post.publishedAt,
  dateModified: post.publishedAt,
  articleSection: post.category,
  inLanguage: 'fr',
  author: publisherRef,
  publisher: publisherRef,
});

export const toolListLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: LIVE_TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: absoluteUrl(toolPath(t)) })),
};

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
  publisher: publisherRef,
  creator: publisherRef,
});
