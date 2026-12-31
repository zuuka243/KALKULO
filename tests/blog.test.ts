import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_POSTS, TOOL_LINKS, getPillarPosts, isPublished, renderPost, resolveLink } from '../lib/blog.ts';
import { getAffiliate, AFFILIATES } from '../lib/affiliates.ts';
import { parseFrontmatter, renderMarkdown } from '../lib/markdown.ts';
import { POST_PHOTOS } from '../lib/post-photos.ts';
import { TOOLS } from '../lib/tools.ts';

const words = (s: string) => s.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

test('Blog : 30 articles sans doublon, trois guides en ligne puis un article par jour au plus', () => {
  assert.equal(ALL_POSTS.length, 30);
  assert.equal(new Set(ALL_POSTS.map((p) => p.slug)).size, 30);
  assert.equal(new Set(ALL_POSTS.map((p) => p.seoTitle)).size, 30);
  const launch = ALL_POSTS.filter((p) => p.publishedAt === '2026-12-28');
  assert.deepEqual(getPillarPosts().map((p) => p.slug).sort(), launch.map((p) => p.slug).sort());
  assert.equal(launch.length, 3);
  const later = ALL_POSTS.filter((p) => !launch.includes(p)).map((p) => p.publishedAt);
  assert.equal(new Set(later).size, 27);
  assert.ok(later.every((d) => d > '2026-12-28' && d <= '2027-01-27'));
});

test('Blog : longueur, FAQ, extrait et liens de chaque article', () => {
  for (const p of ALL_POSTS) {
    const n = words(p.body);
    assert.ok(n >= 800 && n <= 1100, `${p.slug} : ${n} mots`);
    assert.equal(p.faq.length, 3, p.slug);
    assert.ok(p.excerpt.length <= 170, `${p.slug} : extrait de ${p.excerpt.length} caractères`);
    assert.ok(p.readingTime > 0, p.slug);
    assert.ok(p.seoTitle.length <= 50, `${p.slug} : titre court de ${p.seoTitle.length} caractères`);
    const html = renderPost(p);
    assert.match(html, /<table>/, p.slug);
    assert.match(html, /href="\/(finance|calcul|sante|dates|texte|lifestyle)\//, p.slug);
    assert.doesNotMatch(html.replace(/<[^>]+>/g, ''), /\*\*|\]\(|^\s*\||(^|\n)#/, `${p.slug} : Markdown non converti`);
  }
});

test('Blog : parution à minuit UTC, liens vers les articles à venir en simple texte', () => {
  const post = ALL_POSTS.at(-1)!;
  assert.equal(isPublished(post, new Date('2026-12-27T23:59:59Z')), false);
  assert.equal(isPublished(post, new Date('2026-12-28T00:00:00Z')), true);
  assert.equal(resolveLink('/capacite-emprunt'), '/finance/capacite-emprunt/');
  assert.equal(resolveLink('/tva-taxes'), '/finance/calculateur-tva/');
  assert.throws(() => resolveLink('/inconnu'));
  for (const slug of Object.values(TOOL_LINKS)) assert.ok(slug === null || TOOLS.some((t) => t.slug === slug && t.live), String(slug));
});

test('Markdown : échappement, tableau, listes et espaces insécables', () => {
  assert.equal(renderMarkdown('a <b> & **c**', () => null), '<p>a &lt;b&gt; &amp; <strong>c</strong></p>');
  assert.equal(renderMarkdown('1 000 €', () => null), '<p>1\u00a0000\u00a0€</p>');
  assert.equal(renderMarkdown('[x](/y)', () => null), '<p>x</p>');
  assert.match(renderMarkdown('| a | b |\n|---|---|\n| 1 | |', () => null), /<th scope="row">1<\/th><td><\/td>/);
  assert.throws(() => parseFrontmatter('sans en-tête'));
});

test('Photos : une par article, décrite et créditée', () => {
  assert.deepEqual(Object.keys(POST_PHOTOS).sort(), ALL_POSTS.map((p) => p.slug).sort());
  for (const p of Object.values(POST_PHOTOS)) assert.ok(p.alt && p.author && p.id.length === 11);
});

test('Partenaires désactivés par défaut', () => {
  for (const id of Object.keys(AFFILIATES)) assert.equal(getAffiliate(id as keyof typeof AFFILIATES), null);
});
