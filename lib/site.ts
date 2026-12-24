export const SITE = {
  name: 'Kalkulo',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://kalkulo.com').replace(/\/$/, ''),
  publisher: 'Zuuka Investment Group SASU',
  description:
    'Calculateurs, simulateurs et convertisseurs gratuits, instantanés et sans inscription pour la France, la Suisse et le Québec.',
} as const;

/**
 * Informations légales affichées sur le site. Une valeur vide apparaît comme
 * « à compléter » : tout renseigner avant la mise en ligne.
 */
export const COMPANY = {
  headOffice: '',
  registration: '',
  capital: '',
  vatNumber: '',
  publicationDirector: '',
  email: '',
  phone: '',
  hostName: '',
  hostAddress: '',
  hostContact: '',
  /** Responsable de la protection des renseignements personnels (Loi 25). */
  privacyOfficer: '',
};

/** Date de la dernière mise à jour des contenus, reprise dans le sitemap. */
export const CONTENT_UPDATED = '2026-12-23';

/** Passer `live` à true dès que la page existe : le footer et le sitemap suivent. */
export const LEGAL_PAGES = [
  { href: '/a-propos', label: 'À propos', live: true },
  { href: '/mentions-legales', label: 'Mentions légales', live: true },
  { href: '/confidentialite', label: 'Politique de confidentialité', live: true },
];

export const absoluteUrl = (path: string) => `${SITE.url}${path === '/' ? '' : path}`;
