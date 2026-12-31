import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isAffiliateCategory, type AffiliateCategory } from './affiliates.ts';
import { parseFrontmatter, renderMarkdown, type FrontValue } from './markdown.ts';
import { POST_PHOTOS, type PostPhoto } from './post-photos.ts';
import { TOOLS, toolPath, type Tool } from './tools.ts';

/** Lit content/blog/ à la compilation. À n'importer que depuis du code serveur. */
const BLOG_DIR = join(process.cwd(), 'content', 'blog');

export const REGIONS = { france: 'France', suisse: 'Suisse', quebec: 'Québec' } as const;
export type Region = keyof typeof REGIONS;

export interface Post {
  title: string;
  /** Titre court pour Google et l'onglet, 50 caractères au plus. */
  seoTitle: string;
  slug: string;
  excerpt: string;
  /** AAAA-MM-JJ : l'article paraît à la première compilation à partir de cette date (minuit UTC). */
  publishedAt: string;
  category: string;
  regions: Region[];
  readingTime: number;
  relatedTools: string[];
  affiliateCategory: AffiliateCategory | null;
  faq: { question: string; answer: string }[];
  body: string;
}

/**
 * Adresses courtes utilisées dans les articles → outil du site. `null` signalerait un outil
 * prévu mais pas encore en ligne : le lien s'affiche alors en simple texte.
 */
export const TOOL_LINKS: Record<string, string | null> = {
  'salaire-brut-net': 'salaire-brut-net',
  'pret-immobilier': 'pret-immobilier',
  'interets-composes': 'interets-composes',
  'tva-taxes': 'calculateur-tva',
  pourcentage: 'calculateur-pourcentage',
  'imc-calories': 'imc-calories',
  'difference-dates': 'difference-dates',
  'compteur-mots': 'compteur-mots',
  'mot-de-passe': 'mot-de-passe',
  'combien-vaut-votre-temps': 'cout-en-heures-de-vie',
  'capacite-emprunt': 'capacite-emprunt',
  'louer-ou-acheter': 'louer-ou-acheter',
  'rentabilite-locative': 'rentabilite-locative',
  'tjm-freelance': 'tjm-freelance',
  'comparateur-offre-emploi': 'comparateur-offre-emploi',
  'cout-trajet': 'cout-trajet',
};

function linkedTool(short: string): Tool | null {
  if (!(short in TOOL_LINKS)) throw new Error(`Outil inconnu dans un article : ${short}`);
  return TOOLS.find((t) => t.live && t.slug === TOOL_LINKS[short]) ?? null;
}

export function parsePost(source: string, file: string): Post {
  try {
    const { data, body } = parseFrontmatter(source);
    const text = (key: string): string => {
      const value: FrontValue | undefined = data[key];
      if (typeof value !== 'string' || !value) throw new Error(`champ « ${key} » manquant`);
      return value;
    };
    const list = (key: string): string[] => {
      const value = data[key];
      if (!Array.isArray(value) || value.some((v) => typeof v !== 'string')) throw new Error(`liste « ${key} » manquante`);
      return value as string[];
    };
    const publishedAt = text('publishedAt');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) || Number.isNaN(Date.parse(publishedAt))) throw new Error('publishedAt invalide');
    const regions = list('regions');
    if (!regions.every((r): r is Region => r in REGIONS)) throw new Error('région inconnue');
    const affiliate = text('affiliateCategory');
    if (affiliate !== 'aucune' && !isAffiliateCategory(affiliate)) throw new Error('affiliateCategory inconnue');
    const faq = data.faq as Record<string, string>[];
    if (!Array.isArray(faq) || !faq.every((f) => f.question && f.answer)) throw new Error('faq incomplète');
    const relatedTools = list('relatedTools');
    relatedTools.forEach(linkedTool);
    return {
      title: text('title'),
      seoTitle: text('seoTitle'),
      slug: text('slug'),
      excerpt: text('excerpt'),
      publishedAt,
      category: text('category'),
      regions,
      readingTime: Number(text('readingTime')),
      relatedTools,
      affiliateCategory: isAffiliateCategory(affiliate) ? affiliate : null,
      faq: faq.map((f) => ({ question: f.question!, answer: f.answer! })),
      body,
    };
  } catch (error) {
    throw new Error(`${file} : ${(error as Error).message}`);
  }
}

/** Tous les articles, programmés compris, du plus récent au plus ancien. */
export const ALL_POSTS: Post[] = readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => parsePost(readFileSync(join(BLOG_DIR, f), 'utf8'), f))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const isPublished = (post: Post, now = new Date()) =>
  process.env.NEXT_PUBLIC_SHOW_ALL_POSTS === 'true' || new Date(post.publishedAt) <= now;

export const getPublishedPosts = (): Post[] => ALL_POSTS.filter((p) => isPublished(p));

/** Guides de fond, mis en avant sur la page d'accueil. */
const PILLARS = ['france-suisse-quebec-salaire-net-2026', 'acheter-ou-louer-residence-principale-2026', 'calculer-tjm-freelance-france-suisse-quebec'];

export const getPillarPosts = (): Post[] => getPublishedPosts().filter((p) => PILLARS.includes(p.slug)).sort((a, b) => PILLARS.indexOf(a.slug) - PILLARS.indexOf(b.slug));

export const postPath = (post: Post) => `/blog/${post.slug}/`;

/** Photo de l'article en deux largeurs, ou null tant que ses fichiers ne sont pas dans public/blog/photos/. */
export function postPhoto(post: Post): (PostPhoto & { small: string; large: string }) | null {
  const photo = POST_PHOTOS[post.slug];
  const [small, large] = [`/blog/photos/${post.slug}-640.webp`, `/blog/photos/${post.slug}.webp`];
  return photo && existsSync(join(process.cwd(), 'public', large)) ? { ...photo, small, large } : null;
}

export const postTools = (post: Post): Tool[] =>
  post.relatedTools.map(linkedTool).filter((t): t is Tool => t !== null);

/** Articles proches : même catégorie d'abord, puis les plus récents. */
export function relatedPosts(post: Post, limit = 3): Post[] {
  const others = getPublishedPosts().filter((p) => p.slug !== post.slug);
  return [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, limit);
}

/** Lien vers un outil ou un article : simple texte tant que la page n'est pas en ligne. */
export function resolveLink(href: string): string | null {
  if (!href.startsWith('/')) return href;
  const path = href.replace(/^\/|\/$/g, '');
  if (path.startsWith('blog/')) {
    const post = ALL_POSTS.find((p) => p.slug === path.slice(5));
    if (!post) throw new Error(`Article inconnu : ${href}`);
    return isPublished(post) ? postPath(post) : null;
  }
  const tool = linkedTool(path);
  return tool && toolPath(tool);
}

export const renderPost = (post: Post) => renderMarkdown(post.body, resolveLink);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
