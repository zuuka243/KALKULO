import data from '../content/sponsors/active-ads.json' with { type: 'json' };
import { isoDay, pickAd, toolSponsor, type AdRegion, type SponsoredAd } from './sponsor-ads.ts';

/** Annonces payées, ajoutées par le webhook de paiement. Le format est vérifié par tests/sponsors.test.ts. */
export const ALL_ADS = data as SponsoredAd[];

/**
 * Jour de la compilation, fixé par next.config.ts. Le serveur et le navigateur lisent la même
 * valeur : la page ne change pas au chargement. La publication quotidienne retire les annonces finies.
 */
export const BUILD_DAY = process.env.NEXT_PUBLIC_BUILD_DAY || isoDay();

export const getSponsoredAd = (slug: string, regions: readonly AdRegion[]) => pickAd(ALL_ADS, slug, regions, BUILD_DAY);
export const getToolSponsor = (slug: string) => toolSponsor(ALL_ADS, slug, BUILD_DAY);
