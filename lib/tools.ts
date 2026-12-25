/**
 * Registre unique des outils : il alimente l'accueil, la navigation, le
 * sitemap, le maillage interne et les métadonnées. Pour publier un outil,
 * créer sa page puis passer `live` à true.
 */
export type CategorySlug = 'finance' | 'calcul' | 'sante' | 'dates' | 'texte' | 'lifestyle';

export interface Category {
  slug: CategorySlug;
  name: string;
  /** H1 et titre de la page de catégorie. */
  title: string;
  description: string;
}

export interface Tool {
  slug: string;
  category: CategorySlug;
  /** Nom court : cartes, fil d'Ariane. */
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  tagline: string;
  keywords: string[];
  popular?: boolean;
  /** Outils proposés en bas de page ; à défaut, ceux de la même catégorie. */
  related?: string[];
  live: boolean;
}

export const CATEGORIES: Category[] = [
  { slug: 'finance', name: 'Finance', title: 'Calculateurs financiers gratuits', description: 'Salaire net, prêt immobilier, intérêts composés, TVA et taxes : des simulateurs gratuits pour la France, la Suisse, le Québec et la Belgique.' },
  { slug: 'calcul', name: 'Calcul', title: 'Outils de calcul gratuits', description: "Calculez un pourcentage, une hausse, une baisse ou un prix après remise, avec les formules et des exemples. Gratuit et sans inscription." },
  { slug: 'sante', name: 'Santé', title: 'Calculateurs santé gratuits', description: "Calculez votre IMC et estimez vos besoins caloriques, en kilos ou en livres, avec les repères de l'OMS. Gratuit, confidentiel et sans inscription." },
  { slug: 'dates', name: 'Dates et temps', title: 'Calculateurs de dates gratuits', description: 'Comptez les jours entre deux dates, les jours ouvrés du lundi au vendredi et votre âge exact. Gratuit, instantané et sans inscription.' },
  { slug: 'texte', name: 'Texte et sécurité', title: 'Outils texte et sécurité gratuits', description: 'Comptez les mots et les caractères d’un texte, testez la force d’un mot de passe et créez-en un plus sûr. Tout reste dans votre navigateur.' },
  { slug: 'lifestyle', name: 'Lifestyle', title: 'Outils du quotidien gratuits', description: 'Découvrez combien d’heures de travail coûte un achat, en euros, en francs suisses ou en dollars canadiens. Un autre regard sur vos dépenses.' },
];

export const TOOLS: Tool[] = [
  {
    slug: 'salaire-brut-net',
    category: 'finance',
    name: 'Salaire brut / net',
    h1: 'Calculateur de salaire brut en net 2026 : France, Suisse et Québec',
    metaTitle: 'Calculateur salaire brut net 2026 : France, Suisse, Québec',
    metaDescription:
      'Convertissez votre salaire brut en net en France, en Suisse et au Québec : cotisations, LPP, impôt fédéral et provincial. Gratuit et sans inscription.',
    tagline: 'Votre salaire net en France, en Suisse et au Québec, cotisation par cotisation.',
    keywords: ['paie', 'cotisations', 'AVS', 'LPP', 'RRQ', 'impôt', 'prélèvement à la source', 'cadre', 'fiche de paie', 'revenu'],
    popular: true,
    live: true,
  },
  {
    slug: 'pret-immobilier',
    category: 'finance',
    name: 'Prêt immobilier',
    h1: 'Simulateur de prêt immobilier : mensualité, intérêts et amortissement',
    metaTitle: 'Simulateur de prêt immobilier : France, Suisse, Québec',
    metaDescription:
      "Calculez la mensualité de votre prêt immobilier, le coût des intérêts, l'assurance et le tableau d'amortissement. France, Suisse, Québec. Gratuit.",
    tagline: "Mensualité, coût des intérêts, assurance et tableau d'amortissement.",
    keywords: ['crédit', 'hypothèque', 'mensualité', 'emprunt', 'maison', 'amortissement', 'assurance emprunteur', 'taux'],
    popular: true,
    live: true,
  },
  {
    slug: 'interets-composes',
    category: 'finance',
    name: 'Intérêts composés et FIRE',
    h1: "Calculateur d'intérêts composés et d'épargne (FIRE)",
    metaTitle: "Calculateur d'intérêts composés et FIRE : €, CHF, $ CAD",
    metaDescription:
      'Simulez votre épargne en euros, francs suisses ou dollars canadiens : versements, taux, durée, graphique annuel et objectif FIRE. Gratuit.',
    tagline: 'Visualisez la part de vos versements et celle des intérêts, année par année.',
    keywords: ['épargne', 'placement', 'bourse', 'ETF', 'retraite', 'indépendance financière', 'capital', 'rendement'],
    popular: true,
    live: true,
  },
  {
    slug: 'calculateur-tva',
    category: 'finance',
    name: 'TVA et taxes HT / TTC',
    h1: 'Calculateur de TVA et taxes : HT en TTC, France, Suisse, Québec, Belgique',
    metaTitle: 'Calculateur TVA 2026 : France, Suisse, Belgique, Québec',
    metaDescription:
      'Convertissez HT en TTC et TTC en HT avec les taux 2026 : France 20 %, Suisse 8,1 %, Belgique 21 %, TPS et TVQ au Québec. Gratuit et instantané.',
    tagline: 'HT vers TTC et TTC vers HT, avec les taux officiels de quatre pays.',
    keywords: ['TVA', 'TPS', 'TVQ', 'hors taxes', 'taxe', 'facture', 'prix', 'MWST'],
    popular: true,
    live: true,
  },
  {
    slug: "calculateur-pourcentage",
    category: "calcul",
    name: "Pourcentage tout-en-un",
    h1: "Calculateur de pourcentage : part, variation et remise",
    metaTitle: "Calculateur de pourcentage : variation et remise",
    metaDescription: "Calculez X % d'un nombre, une hausse ou une baisse en pourcentage et un prix après remise. Formules et exemples. Gratuit, sans inscription.",
    tagline: "X % de Y, variation entre deux valeurs et prix après remise.",
    keywords: ["solde", "remise", "réduction", "variation", "augmentation", "rabais", "promotion"],
    popular: true,
    related: ["calculateur-tva", "cout-en-heures-de-vie", "salaire-brut-net"],
    live: true,
  },
  {
    slug: "imc-calories",
    category: "sante",
    name: "IMC et besoins caloriques",
    h1: "Calcul d'IMC et des besoins caloriques",
    metaTitle: "Calcul IMC et calories, en kg ou en livres (adultes)",
    metaDescription: "Calculez votre IMC, situez-le sur l'échelle de l'OMS et estimez votre métabolisme de base et vos besoins caloriques. Gratuit et confidentiel.",
    tagline: "Votre IMC sur l'échelle de l'OMS et votre métabolisme de base.",
    keywords: ["poids", "BMI", "calories", "métabolisme", "taille", "corpulence", "kcal"],
    related: ["calculateur-pourcentage", "difference-dates", "cout-en-heures-de-vie"],
    live: true,
  },
  {
    slug: "difference-dates",
    category: "dates",
    name: "Différence entre deux dates et âge",
    h1: "Calculateur de jours entre deux dates et âge exact",
    metaTitle: "Jours entre deux dates, jours ouvrés et âge exact",
    metaDescription: "Comptez les jours entre deux dates, avec ou sans les week-ends, et calculez un âge exact en années, mois et jours. Gratuit et instantané.",
    tagline: "Jours totaux, jours ouvrés et âge exact.",
    keywords: ["jours ouvrés", "âge", "durée", "calendrier", "anniversaire", "délai", "naissance"],
    related: ["cout-en-heures-de-vie", "compteur-mots", "calculateur-pourcentage"],
    live: true,
  },
  {
    slug: "compteur-mots",
    category: "texte",
    name: "Compteur de mots et caractères",
    h1: "Compteur de mots et de caractères en ligne",
    metaTitle: "Compteur de mots et caractères : X, LinkedIn",
    metaDescription: "Comptez mots, caractères et temps de lecture en direct, et vérifiez les limites de X, LinkedIn et Instagram. Gratuit, votre texte reste chez vous.",
    tagline: "Temps de lecture et limites de X, LinkedIn et Instagram.",
    keywords: ["texte", "signes", "twitter", "rédaction", "instagram", "linkedin", "lecture"],
    related: ["mot-de-passe", "calculateur-pourcentage", "difference-dates"],
    live: true,
  },
  {
    slug: "mot-de-passe",
    category: "texte",
    name: "Mot de passe : test et générateur",
    h1: "Testeur de mot de passe et générateur sécurisé",
    metaTitle: "Test de mot de passe et générateur sécurisé",
    metaDescription: "Mesurez la force d'un mot de passe, estimez son temps de craquage et générez un mot de passe aléatoire. Calcul local, gratuit, sans inscription.",
    tagline: "Évaluez la force de vos mots de passe et créez-en de plus sûrs.",
    keywords: ["sécurité", "password", "entropie", "piratage", "générateur", "craquage"],
    related: ["compteur-mots", "difference-dates", "calculateur-pourcentage"],
    live: true,
  },
  {
    slug: "cout-en-heures-de-vie",
    category: "lifestyle",
    name: "Combien vaut votre temps ?",
    h1: "Combien vaut votre temps ? Le coût d'un achat en heures de vie",
    metaTitle: "Coût d'un achat en heures de travail : €, CHF, $ CAD",
    metaDescription: "Convertissez un prix en heures et en jours de travail selon votre revenu net, en euros, francs suisses ou dollars canadiens. Gratuit, à partager.",
    tagline: "Le prix d'un achat converti en heures de travail.",
    keywords: ["achat", "heures", "travail", "budget", "temps", "tiktok", "dépense"],
    popular: true,
    related: ["salaire-brut-net", "interets-composes", "calculateur-pourcentage"],
    live: true,
  },
];

export const LIVE_TOOLS = TOOLS.filter((t) => t.live);

export const toolPath = (tool: Tool) => `/${tool.category}/${tool.slug}/`;

export function getTool(slug: string): Tool {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Outil inconnu : ${slug}`);
  return tool;
}

export function getCategory(slug: CategorySlug): Category {
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) throw new Error(`Catégorie inconnue : ${slug}`);
  return category;
}

export const isCategoryLive = (slug: CategorySlug) => LIVE_TOOLS.some((t) => t.category === slug);

/** Page de la catégorie si elle existe, sinon son ancre sur l'accueil. */
export const categoryHref = (slug: CategorySlug) => (isCategoryLive(slug) ? `/${slug}` : `/#${slug}`);

/** Sélection éditoriale si elle existe, sinon la même catégorie puis les autres. */
export function similarTools(tool: Tool, limit = 3): Tool[] {
  if (tool.related) return tool.related.map(getTool).filter((t) => t.live).slice(0, limit);
  const others = LIVE_TOOLS.filter((t) => t.slug !== tool.slug);
  return [
    ...others.filter((t) => t.category === tool.category),
    ...others.filter((t) => t.category !== tool.category),
  ].slice(0, limit);
}
