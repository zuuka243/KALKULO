/** Photos des articles (licence Unsplash, usage commercial autorisé), hébergées dans public/blog/photos/. */
export interface PostPhoto {
  alt: string;
  /** Compte Unsplash de l'auteur ou de l'autrice. */
  author: string;
  /** Identifiant de la photo sur unsplash.com/photos/. */
  id: string;
}

export const POST_PHOTOS: Record<string, PostPhoto> = {
  'france-suisse-quebec-salaire-net-2026': { alt: "Jet d'eau et bateau blanc sur le lac Léman, à Genève", author: 'yomira_studio', id: 'WtzOzXJW8HQ' },
  'travailleur-frontalier-suisse-salaire-net-lamal-cmu': { alt: 'Vue aérienne de Genève et du pont sur le lac', author: 'xavier_von_erlach', id: 'yEsQzAhDKQs' },
  'fiche-de-paie-quebec-rrq-rqap-impot-2026': { alt: 'Rue enneigée bordée de voitures à Montréal', author: 'etiennedelorieux', id: 'QLw4Meee2RI' },
  'salaire-cadre-non-cadre-france-2026': { alt: 'Feuilles blanches et clavier sur un bureau', author: 'paicooficial', id: 'ZDYN7azwO6c' },
  'negocier-augmentation-salaire-brut-net': { alt: 'Salle de réunion vide avec une grande table', author: 'bchild311', id: 'GWe0dlVD9e0' },
  'imposition-13eme-mois-prime-france-suisse-quebec': { alt: 'Pièces de monnaie de plusieurs pays vues de dessus', author: 'pedroj_conesa', id: 'LC4LkC29GBs' },
  'cout-achat-heures-de-vie-methode': { alt: 'Sablier en verre sur fond blanc', author: 'wilhelmgunkel', id: 'jKFlCK60Vak' },
  'capacite-emprunt-immobilier-france-suisse-quebec': { alt: "Façade d'une maison contemporaine avec jardin", author: 'naomi_ruth', id: 'EMPLSuvDuhQ' },
  'acheter-ou-louer-residence-principale-2026': { alt: 'Maison éclairée au milieu des arbres', author: 'notsazuki', id: 'ZxDX8D9HHNM' },
  'comprendre-tableau-amortissement-credit-immobilier': { alt: 'Calculatrice et stylo posés sur un carnet rouge', author: 'rechaoktaviani', id: 'h2aDKwigQeA' },
  'calculer-rentabilite-locative-nette-cashflow': { alt: 'Immeuble haussmannien à Paris', author: 'wyattsimpson98', id: '3v0aQxhZtVk' },
  'celiapp-reer-pilier-3a-pel-apport-immobilier': { alt: 'Grand tas de pièces de monnaie', author: 'moneyphotos', id: 'mNC_avQmeq8' },
  'taux-nominal-vs-taeg-comparer-pret-immobilier': { alt: 'Calculatrice turquoise et stylo blanc', author: 'sasun1990', id: 'mQ4dmENW2sM' },
  'apport-personnel-immobilier-ou-placer-epargne': { alt: 'Salon clair et moderne', author: 'spacejoy', id: '9M66C_w_ToM' },
  'calculer-tjm-freelance-france-suisse-quebec': { alt: 'Tasse de café et ordinateur portable sur un bureau', author: 'sadswim', id: 'DJ7bWa-Gwks' },
  'tva-france-suisse-quebec-tps-tvq-2026': { alt: 'Terminal de paiement et ticket de caisse', author: 'towfiqu999999', id: 'xkArbdUcUeE' },
  'facturer-client-etranger-tva-autoliquidation': { alt: "Carte du monde au-dessus d'un bureau", author: 'nicnut', id: 'nkbxlt5dc6M' },
  'micro-entrepreneur-eurl-sasu-quand-changer-statut': { alt: "Outils d'artisan rangés sur un mur", author: 'barnimages', id: 't5YUoHW6zRo' },
  'independant-suisse-raison-individuelle-avs-pilier-3a': { alt: 'Village suisse au pied des montagnes', author: 'federi', id: 'SDz64BiMQqc' },
  'travailleur-autonome-quebec-rrq-rqap-tps-tvq': { alt: 'Bureau installé à la maison', author: 'collovhome', id: 'UUsQk_9bdR8' },
  'calculer-marge-commerciale-taux-de-marque-remise': { alt: 'Vêtements suspendus dans une boutique', author: 'priscilladupreez', id: 'my5cwTzhmNI' },
  'magie-interets-composes-atteindre-500000-euros': { alt: 'Jeune plante poussant sur des pièces de monnaie', author: 'micheile', id: 'lZ_4nPFKcV8' },
  'mouvement-fire-francophonie-regle-des-4-pourcent': { alt: "Hamac au bord de l'eau", author: 'herve_papaux', id: 'dbYj3PzdR1c' },
  'imc-oms-metabolisme-de-base-mifflin-st-jeor': { alt: 'Rubans à mesurer de plusieurs couleurs', author: 'sernarial', id: 'zPZ9vqqDNBA' },
  'deficit-calorique-sain-perte-de-poids-durable': { alt: 'Bol de légumes frais', author: 'annapelzer', id: 'IGfIGP5ONV0' },
  'voiture-electrique-vs-essence-cout-100-km-2026': { alt: 'Voiture électrique en charge devant une maison', author: 'achrislive', id: 'EGKP0FpNSzI' },
  'creer-mot-de-passe-inviolable-entropie-anssi': { alt: "Cadenas posé sur un clavier d'ordinateur", author: 'flyd2069', id: 'mT7lXZPjk7U' },
  'limites-caracteres-linkedin-x-instagram-temps-lecture': { alt: 'Machine à écrire turquoise', author: 'lucaonniboni', id: '4v9Kk01mEbY' },
  'calculer-jours-ouvres-preavis-conges-france-suisse-quebec': { alt: 'Calendrier et feutre noir', author: 'esteejanssens', id: 'zni0zgb3bkQ' },
  'bilan-financier-annuel-7-indicateurs-patrimoine': { alt: 'Graphique dessiné à la main sur une feuille', author: 'isaacmsmith', id: '6EnTPvPPL6I' },
};
