export const SITE = {
  name: 'Kalkulo',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://monkalkulo.com').replace(/\/$/, ''),
  description:
    'Calculateurs, simulateurs et convertisseurs gratuits, instantanés et sans inscription pour la France, la Suisse et le Québec.',
} as const;

/** Date de la dernière mise à jour des contenus, reprise dans le sitemap. */
export const CONTENT_UPDATED = '2027-01-01';

/** Dernière modification des textes légaux, affichée sur ces pages. */
export const LEGAL_UPDATED = '2027-01-01';

/** Passer `live` à true dès que la page existe : le footer et le sitemap suivent. */
export const LEGAL_PAGES = [
  { href: '/a-propos', label: 'À propos', live: true },
  { href: '/mentions-legales', label: 'Mentions légales', live: true },
  { href: '/politique-de-confidentialite', label: 'Politique de confidentialité', live: true },
  { href: '/conditions-utilisation', label: "Conditions d'utilisation", live: true },
  { href: '/contact', label: 'Contact', live: true },
];

/** Les pages exportées se terminent par « / » : liens, canonical et sitemap doivent l'écrire pareil. */
export const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

export const absoluteUrl = (path: string) => `${SITE.url}${withSlash(path)}`;

export const FEED_PATH = '/flux.xml';
