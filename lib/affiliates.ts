import type { DecisionTool } from './tools.ts';

/**
 * Encarts partenaires : dans le blog, choisis par `affiliateCategory` dans l'en-tête d'un article ;
 * sous les simulateurs, choisis par `tools` et par le pays sélectionné (`regions`).
 * Rien ne s'affiche tant que `enabled` vaut false ou que `url` est vide. Avant d'activer un
 * partenaire : contrat signé, texte exact, droit de démarcher dans chaque pays visé (crédit et
 * placement sont réglementés), et politique de confidentialité à jour.
 */
export type AffiliateRegion = 'FR' | 'CH' | 'QC' | 'ALL';

export interface Affiliate {
  enabled: boolean;
  regions: AffiliateRegion[];
  /** Simulateurs concernés ; vide pour un partenaire réservé au blog. */
  tools: DecisionTool[];
  url: string;
  title: string;
  text: string;
  cta: string;
}

export const AFFILIATES = {
  'banque-change': {
    enabled: false,
    regions: ['ALL'],
    tools: ['comparateur-offre-emploi'],
    url: '',
    title: 'Comparer les comptes multidevises',
    text: 'Frais de tenue de compte, marge sur le taux de change, retraits à l’étranger : comparez le coût total avant d’ouvrir un compte.',
    cta: 'Voir l’offre',
  },
  'frontalier-change': {
    enabled: false,
    regions: ['FR', 'CH'],
    tools: [],
    url: '',
    title: 'Convertir un salaire de francs suisses en euros',
    text: 'La marge appliquée au taux de change compte souvent plus que les frais affichés. Comparez le montant réellement reçu en euros.',
    cta: 'Voir l’offre',
  },
  'banque-quebec': {
    enabled: false,
    regions: ['QC'],
    tools: ['comparateur-offre-emploi'],
    url: '',
    title: 'Ouvrir un compte au Québec',
    text: 'Comparez les frais mensuels, le nombre d’opérations incluses et les conditions réservées aux nouveaux arrivants.',
    cta: 'Voir l’offre',
  },
  'credit-immo': {
    enabled: false,
    regions: ['FR'],
    tools: ['louer-ou-acheter', 'capacite-emprunt', 'rentabilite-locative'],
    url: '',
    title: 'Comparer plusieurs offres de prêt',
    text: 'Un courtier met plusieurs banques en concurrence. Vérifiez ses honoraires et comparez les offres sur le taux tout compris.',
    cta: 'Comparer les offres',
  },
  'epargne-etf': {
    enabled: false,
    regions: ['ALL'],
    tools: [],
    url: '',
    title: 'Comparer les frais de placement',
    text: 'Les frais annuels réduisent directement le rendement. Tout placement en bourse comporte un risque de perte en capital.',
    cta: 'Comparer les frais',
  },
  'pro-comptabilite': {
    enabled: false,
    regions: ['ALL'],
    tools: ['tjm-freelance'],
    url: '',
    title: 'Tenir sa comptabilité et ses factures',
    text: 'Un logiciel adapté applique les bons taux de taxe, numérote les factures et prépare les déclarations.',
    cta: 'Voir le logiciel',
  },
  cybersecurite: {
    enabled: false,
    regions: ['ALL'],
    tools: [],
    url: '',
    title: 'Choisir un gestionnaire de mots de passe',
    text: 'Vérifiez le chiffrement, les audits publiés et la possibilité d’exporter vos données avant de choisir.',
    cta: 'Voir l’offre',
  },
  'sante-sport': {
    enabled: false,
    regions: ['ALL'],
    tools: [],
    url: '',
    title: 'Suivre son activité et son alimentation',
    text: 'Une application aide à garder un rythme régulier. Elle ne remplace pas l’avis d’un professionnel de santé.',
    cta: 'Voir l’application',
  },
  'hypotheque-suisse': {
    enabled: false,
    regions: ['CH'],
    tools: ['louer-ou-acheter', 'capacite-emprunt', 'rentabilite-locative'],
    url: '',
    title: 'Comparer les hypothèques en Suisse',
    text: 'Banques, assurances et caisses de pension n’appliquent pas les mêmes taux. Comparez aussi la durée et les frais de sortie.',
    cta: 'Comparer les hypothèques',
  },
  'hypotheque-quebec': {
    enabled: false,
    regions: ['QC'],
    tools: ['louer-ou-acheter', 'capacite-emprunt', 'rentabilite-locative'],
    url: '',
    title: 'Comparer les prêts hypothécaires au Québec',
    text: 'Le taux compte, mais aussi les pénalités de remboursement anticipé. Comparez plusieurs prêteurs avant de signer.',
    cta: 'Comparer les prêts',
  },
} satisfies Record<string, Affiliate>;

export type AffiliateCategory = keyof typeof AFFILIATES;

export const isAffiliateCategory = (id: string): id is AffiliateCategory => id in AFFILIATES;

/** Encart prêt à afficher, ou null s'il est désactivé ou sans lien. */
export function getAffiliate(id: AffiliateCategory | null): Affiliate | null {
  const affiliate: Affiliate | null = id && AFFILIATES[id];
  return affiliate?.enabled && affiliate.url ? affiliate : null;
}

/**
 * Partenaire actif pour un simulateur et les pays choisis. Une offre propre au pays passe
 * devant une offre valable partout (`ALL`) ; sinon, l'ordre de la liste départage.
 */
export function getToolAffiliate(tool: DecisionTool, regions: readonly AffiliateRegion[], list: readonly Affiliate[] = Object.values(AFFILIATES)): Affiliate | null {
  const active = list.filter((a) => a.enabled && a.url && a.tools.includes(tool));
  return active.find((a) => a.regions.some((r) => regions.includes(r))) ?? active.find((a) => a.regions.includes('ALL')) ?? null;
}
