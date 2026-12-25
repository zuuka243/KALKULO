/**
 * Réglages publicitaires, lus à la compilation. Les annonces ne s'activent que si
 * NEXT_PUBLIC_ENABLE_ADS vaut « true » et que l'identifiant client est renseigné.
 */
export const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? '';
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ADS === 'true' && AD_CLIENT !== '';

/** `box` réserve la hauteur dès le HTML ; `height` fixe celle de l'annonce. Garder les deux égales (CLS nul). */
export const AD_PLACEMENTS = {
  top: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP, height: 90, box: 'min-h-[90px]' },
  result: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT, height: 250, box: 'min-h-[250px]' },
  sidebar: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR, height: 600, box: 'min-h-[600px]' },
  article: { slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE, height: 250, box: 'min-h-[250px]' },
} as const;

/** Pages sans aucune publicité : leur adresse peut contenir des données de santé. */
const AD_FREE_PATHS = ['/sante/imc-calories/'];

export const isAdFree = (path: string) => AD_FREE_PATHS.includes(path.endsWith('/') ? path : `${path}/`);

export type AdPlacement = keyof typeof AD_PLACEMENTS;

const isLive = (p: AdPlacement) => ADS_ENABLED && Boolean(AD_PLACEMENTS[p].slot);

/** `live` : annonce ; `preview` : repère visible en développement ; `off` : rien n'est rendu. */
export const adMode = (p: AdPlacement): 'live' | 'preview' | 'off' =>
  isLive(p) ? 'live' : process.env.NODE_ENV === 'development' ? 'preview' : 'off';
