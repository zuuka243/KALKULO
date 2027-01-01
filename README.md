# Kalkulo

Calculateurs gratuits et sans inscription, édités par ZUUKA INVESTMENT GROUP SASU.
Next.js (App Router), React, Tailwind CSS, Lucide.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement sur http://localhost:3000 |
| `npm test` | Tests des moteurs de calcul |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` | Génère le site statique dans `out/` |
| `npm start` | Sert `out/` en local, comme l'hébergeur |

## Mise en ligne sur Hostinger

1. Renseigner `.env.local` si besoin : les réglages sont figés au moment du build.
2. Lancer `npm run build`.
3. Envoyer le **contenu** de `out/` dans `public_html`, y compris le fichier caché `.htaccess`.
4. Activer le certificat SSL dans hPanel avant d'ouvrir le site : le `.htaccess` force HTTPS.

Les redirections, le cache, la compression et les en-têtes sont dans `public/.htaccess`, car un export
statique ignore `redirects` et `headers` de `next.config.ts`.

## Système de design

Les couleurs, la police et les ombres sont dans `tailwind.config.ts`, chargé par `@config` dans
`app/globals.css` (Tailwind 4). Le texte posé sur le vert d'action `#10B981` est bleu nuit : le blanc
n'atteint que 2,5:1 de contraste, le bleu nuit 7:1.

## Arborescence

```
app/
  layout.tsx                 Police Inter, header, footer, script AdSense
  page.tsx                   Accueil et recherche instantanée
  globals.css                Curseurs, styles éditoriaux, lien vers tailwind.config.ts
  [categorie]/page.tsx       Page de catégorie (/finance)
  finance/                   salaire-brut-net, pret-immobilier, interets-composes, calculateur-tva
  calcul/                    calculateur-pourcentage
  sante/                     imc-calories
  dates/                     difference-dates
  texte/                     compteur-mots, mot-de-passe
  lifestyle/                 cout-en-heures-de-vie, cout-trajet
  outils/                    Recherche et filtres sur tous les outils
  a-propos/  contact/  mentions-legales/  politique-de-confidentialite/  conditions-utilisation/
  og/[slug]/route.tsx        Images de partage 1200 × 630
  sitemap.ts  robots.ts  not-found.tsx  icon.svg
components/
  AdSlot.tsx                 Emplacements AdSense à hauteur réservée
  AffiliateRecommendation.tsx  Offre partenaire par catégorie, ou renvoi vers un outil
  RelatedCalculators.tsx     Maillage interne en bas de chaque outil
  ShareResultBar.tsx         Lien de simulation, WhatsApp, image PNG, réseaux
  ToolLayout.tsx             Gabarit commun à toutes les pages outil
  CommandSearch.tsx          Recherche de l'accueil (Ctrl+K / Cmd+K)
  HeroSimulator.tsx          Mini-simulateur de l'accueil
  ToolExplorer.tsx           Grille des outils avec filtres et recherche
  Header, Footer, Breadcrumb, ToolCard, ToolIcon, Logo, JsonLd
  tools/                     Interface de chaque calculateur
  LegalPage.tsx              Gabarit des pages légales
  ui/                        Champs, curseurs, drapeaux, jauges, grille 60/40, carte de résultat
lib/
  calc/                      Calculs purs, un fichier par outil
  tools.ts                   Registre des outils et catégories
  examples.ts                Exemple chiffré de chaque carte
  ads.ts                     Réglages AdSense, lus dans l'environnement
  share-url.ts  share-image.ts  Simulations dans l'adresse, image PNG
  site.ts  seo.ts  format.ts
tests/                       calc.test.ts, tools.test.ts, share-url.test.ts
```

## Mettre à jour un barème

Les taux de salaire sont dans `lib/calc/salary.ts`, les taxes dans `lib/calc/vat.ts`, l'impôt français et les
parités de pouvoir d'achat dans `lib/calc/job-offer.ts`, l'impôt à la source suisse dans `lib/calc/swiss-tax.ts`,
les règles des prêteurs dans `lib/calc/borrowing.ts` et les cotisations des indépendants dans `lib/calc/freelance.ts`.
La plupart des textes et des tableaux lisent ces constantes. Les taux de TVA cités dans la FAQ
et les titres de `app/finance/calculateur-tva/page.tsx` et `lib/tools.ts` sont à relire à la main.

## Simulations partageables

`useUrlState` (`components/ui/useUrlState.ts`) relie les champs d'un outil à son adresse, par exemple
`/lifestyle/cout-en-heures-de-vie/#prix=1200&salaire=2500&region=FR`. Les valeurs suivent « # » : elles ne
sont pas envoyées au serveur. Les anciens liens en « ? » restent lus. La date de naissance passe par `linkOnly` : elle ne figure
que dans le lien copié, et l'outil l'efface de l'adresse à l'ouverture, avant le chargement d'AdSense. Ne jamais y mettre un texte ou un mot de passe.

## Publier un nouvel outil

1. Ajouter le calcul dans `lib/calc/` et ses tests.
2. Créer l'interface dans `components/tools/` avec `ToolFrame` et `ResultPanel`.
3. Créer `app/<categorie>/<slug>/page.tsx` avec `ToolLayout`.
4. Compléter l'entrée de `lib/tools.ts` et passer `live` à `true`.
5. Ajouter son icône dans `components/ToolIcon.tsx` et son exemple dans `lib/examples.ts`.

La page « Nos outils », la navigation, le sitemap et le maillage interne suivent automatiquement. L'accueil ne montre que les six outils de `HOME_TOOLS` (`lib/tools.ts`).

## Activer AdSense et l'affiliation

Copier `.env.example` en `.env.local`, renseigner les identifiants, puis reconstruire le site.

| Réglage | Effet |
| --- | --- |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` seul | Balise de validation AdSense, sans script ni annonce |
| et `NEXT_PUBLIC_ENABLE_ADS="true"` | Script AdSense chargé, emplacements avec identifiant affichés |

Avec `npm run dev`, les emplacements inactifs apparaissent en pointillés ; en production, ils disparaissent.

La page IMC et calories ne charge ni annonce ni script Google (`AD_FREE_PATHS` dans `lib/ads.ts`), car son adresse
peut contenir des données de santé.

Avant d'activer AdSense :

- vérifier l'identité de l'éditeur dans `lib/company.ts`, seule source du footer, des pages légales et des données structurées ;
- activer dans AdSense la rubrique « Confidentialité et messages » (consentement pour l'EEE, le Royaume-Uni, la Suisse et le Québec, comme l'annonce la politique de confidentialité) ;
- garder dans `public/ads.txt` le même identifiant que dans `.github/workflows/build-for-hostinger.yml` (vérifié par `tests/ads.test.ts`).

Le site en ligne porte la balise de validation et `ads.txt`. Le script reste désactivé (`NEXT_PUBLIC_ENABLE_ADS: "false"` dans le workflow) tant que le message de consentement n'est pas publié dans AdSense. Les quatre identifiants d'emplacement restent vides tant que les blocs d'annonces ne sont pas créés.

## Blog programmé

- Un article = un fichier Markdown dans `content/blog/`. Il paraît à la première compilation à partir de sa date `publishedAt`.
- `.github/workflows/daily-publish.yml` recompile et publie le site chaque jour à 6 h UTC. Il se lance aussi à la main depuis l'onglet Actions.
- Relire les articles à venir en local : `NEXT_PUBLIC_SHOW_ALL_POSTS=true` dans `.env.local`, puis `npm run dev`.
- Liens vers les outils : adresses courtes (`/salaire-brut-net`), traduites par `TOOL_LINKS` dans `lib/blog.ts`. Un outil prévu mais pas encore en ligne y vaut `null` et s'affiche en simple texte.
- Guides mis en avant sur l'accueil : constante `PILLARS` dans `lib/blog.ts`.
- Encarts partenaires : `lib/affiliates.ts`, désactivés par défaut (`enabled: false`).
- Le dépôt étant public, les articles programmés y sont lisibles avant leur parution sur le site.

## Newsletter, partenaires, événements et B2B

- **Newsletter** : renseigner `NEXT_PUBLIC_NEWSLETTER_FORM_ACTION` dans `.github/workflows/build-for-hostinger.yml` (site en ligne) ou `.env.local` (test). Vide, aucun formulaire ne s'affiche. Les noms de champs de chaque prestataire sont dans `lib/newsletter.ts`. L'adresse est publique, ce n'est pas un secret.
- **Bilan imprimable** : les outils de `DECISION_TOOLS` (`lib/tools.ts`) proposent l'impression ou le PDF. Les règles `@media print` sont dans `app/globals.css`.
- **Partenaires** : dans `lib/affiliates.ts`, remplir `url`, passer `enabled` à `true`, puis choisir `regions` et `tools`. L'encart suit le pays choisi dans le simulateur.
- **Événements** : ajouter une entrée à `content/events/events.json`, puis lancer `npm test`, qui vérifie le format. `featured: true` affiche « Événement Sponsorisé ». `example: true` marque un événement fictif, ni indexé ni décrit à Google : supprimer les exemples dès que de vrais événements arrivent. Un événement terminé quitte la liste à la publication du lendemain.
- **Annonces en libre-service** : `content/sponsors/active-ads.json` contient les annonces, affichées au-dessus du résultat par `components/SponsoredSlot.tsx`. Les règles et les contrôles sont dans `lib/sponsor-ads.ts`, les formules et les prix dans `lib/ad-orders.ts` et `lib/b2b.ts`. Le paiement automatique s'installe avec `automation/self-serve-ads/README.md` ; sans réglage, la commande part par email.
- **Guide des barèmes** : la page `/guide-baremes-2027/` lit les mêmes constantes que les calculateurs. Après un changement de barème : `npm run build`, `npm run guide` (imprime le PDF avec Chrome ou Edge), puis `npm run build`. `components/LeadMagnetModal.tsx` le propose sous les simulateurs complexes et les articles.
- **B2B** : les champs du formulaire « Une autre demande » sont dans `lib/b2b.ts`. Il prépare un email, sans serveur.

## Prospection B2B

Outil local et séparé du site, dans `automation/b2b-outreach/` : voir son `README.md`. Il est exclu de la compilation, et Git ignore les prospects, les journaux et le mot de passe.
