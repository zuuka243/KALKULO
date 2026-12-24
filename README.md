# Kalkulo

Calculateurs gratuits et sans inscription, édités par Zuuka Investment Group SASU.
Next.js (App Router), React, Tailwind CSS, Lucide.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement sur http://localhost:3000 |
| `npm test` | Tests des moteurs de calcul |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` puis `npm start` | Version de production |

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
  lifestyle/                 cout-en-heures-de-vie
  a-propos/  mentions-legales/  confidentialite/
  og/[slug]/route.tsx        Images de partage 1200 × 630
  sitemap.ts  robots.ts  not-found.tsx  icon.svg
components/
  AdBanner.tsx               Emplacements AdSense à hauteur réservée
  AffiliateBox.tsx           Encart « Aller plus loin »
  ToolLayout.tsx               Gabarit commun à toutes les pages outil
  CommandSearch.tsx          Recherche de l'accueil (Ctrl+K / Cmd+K)
  Header, Footer, Breadcrumb, ToolCard, ToolIcon, Logo, JsonLd
  tools/                     Interface de chaque calculateur
  LegalPage.tsx              Gabarit des pages légales
  ui/                        Champs, curseurs, drapeaux, jauges, grille 60/40, carte de résultat
lib/
  calc/                      Calculs purs, un fichier par outil
  tools.ts                   Registre des outils et catégories
  site.ts  seo.ts  format.ts
tests/                       calc.test.ts, tools.test.ts
```

## Mettre à jour un barème

Les taux de salaire sont dans `lib/calc/salary.ts`, les taxes dans `lib/calc/vat.ts`.
La plupart des textes et des tableaux lisent ces constantes. Les taux de TVA cités dans la FAQ
et les titres de `app/finance/calculateur-tva/page.tsx` et `lib/tools.ts` sont à relire à la main.

## Publier un nouvel outil

1. Ajouter le calcul dans `lib/calc/` et ses tests.
2. Créer l'interface dans `components/tools/` avec `ToolFrame` et `ResultPanel`.
3. Créer `app/<categorie>/<slug>/page.tsx` avec `ToolLayout`.
4. Compléter l'entrée de `lib/tools.ts` et passer `live` à `true`.

L'accueil, la navigation, le sitemap et le maillage interne suivent automatiquement.

## Activer AdSense et l'affiliation

Copier `.env.example` en `.env.local`, renseigner les identifiants, puis reconstruire le site.

Avant d'activer AdSense :

- compléter `COMPANY` dans `lib/site.ts` : les champs vides s'affichent en jaune sur les pages légales ;
- activer dans AdSense la rubrique « Confidentialité et messages » (consentement pour l'EEE et la Suisse) ;
- ajouter `public/ads.txt` avec la ligne fournie par AdSense.
