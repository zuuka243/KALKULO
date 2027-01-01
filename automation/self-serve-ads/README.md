# Annonces en libre-service

Un annonceur compose son annonce sur [/partenaires-b2b](https://monkalkulo.com/partenaires-b2b/), paie, et le site la publie seul. Tant que les réglages ci-dessous sont vides, la page prépare une commande par email : rien n'est encaissé.

| Étape | Qui | Ce qui se passe |
| --- | --- | --- |
| 1 | Page Annonceurs | Envoie le contenu à `/commande` |
| 2 | Worker | Contrôle le texte, l'adresse et la disponibilité, puis rend une référence |
| 3 | Prestataire de paiement | Encaisse et notifie le Worker avec cette référence |
| 4 | Worker | Vérifie la signature, le montant et la devise, puis ajoute l'annonce sur GitHub |
| 5 | GitHub, puis Hostinger | Recompilent et publient le site |

**Délai réel.** GitHub compile en 40 secondes environ. Le 1er janvier 2027, la nouvelle version est arrivée en ligne 10 minutes après l'envoi. La page annonce donc « en général en moins de 30 minutes », pas « 2 minutes ».

Une annonce de calculateur reste 30 jours pleins. La publication quotidienne la retire le lendemain de `expiresAt`. Un événement reste jusqu'à sa date de fin.

## À régler avant d'ouvrir le paiement

**1. Trouver un prestataire.** Vérifié le 1er janvier 2027 pour une société établie en RDC :

| Prestataire | Constat |
| --- | --- |
| Lemon Squeezy | À écarter : [fermeture le 31 mars 2027](https://docs.lemonsqueezy.com/help/getting-started/supported-countries), inscriptions closes, et [vente de publicité interdite](https://docs.lemonsqueezy.com/help/getting-started/prohibited-products) |
| Stripe | La RDC ne figure pas dans les [pays acceptés](https://stripe.com/global). Possible seulement avec une société dans un pays de la liste |
| Flutterwave | La RDC n'apparaît pas dans la liste de la [page des tarifs](https://flutterwave.com/us/pricing). À demander à leur service commercial |
| Agrégateurs présents en RDC (FlexPay, Nomba, dLocal) | À contacter. Demandez : carte et mobile money en USD, page de paiement hébergée, référence libre transmise dans la notification |

**2. Écrire des conditions de vente.** Remboursement, retrait d'une annonce, TVA ou taxes, durée : le site n'en a pas encore.

**3. Prévoir la facture.** Le Worker n'en émet pas. Activez celle du prestataire, au nom de ZUUKA INVESTMENT GROUP SASU, ou envoyez-la vous-même à chaque vente.

**4. Garder un œil sur les annonces.** Les contrôles bloquent les raccourcisseurs, les adresses IP, les sites qui ne répondent pas et des sujets comme les jeux d'argent ou les cryptomonnaies. Ils ne reconnaissent pas une fausse banque. Relisez chaque annonce publiée, surtout pour le crédit, l'assurance et le placement.

La newsletter et le relais sur les réseaux, promis par deux formules, restent à faire à la main. L'alerte de l'étape D vous les rappelle.

## Installation du Worker

Il faut un compte [Cloudflare](https://dash.cloudflare.com/sign-up) gratuit. Commandes à lancer depuis ce dossier :

```powershell
cd automation/self-serve-ads
```

```powershell
npx wrangler login
```

```powershell
npx wrangler kv namespace create ORDERS
```

Copiez l'identifiant affiché dans `wrangler.toml`, à la place de `A_REMPLACER`.

### A. Jeton GitHub

Sur GitHub : **Settings > Developer settings > Fine-grained tokens**. Choisissez le seul dépôt `KALKULO`, la permission **Contents : Read and write**, et une expiration. Ce jeton peut modifier le code du site : ne le collez nulle part ailleurs. Notez sa date de fin, car les annonces payées ne paraîtraient plus après.

```powershell
npx wrangler secret put GITHUB_TOKEN
```

```powershell
npx wrangler deploy
```

La dernière commande affiche l'adresse du Worker, par exemple `https://monkalkulo-annonces.votre-compte.workers.dev`.

### B. Avec Stripe

1. Créez trois Payment Links à prix fixe, en USD : 75, 150 et 290. Désactivez la conversion automatique de devise et les codes promo, sinon le montant ne correspond plus.
2. Ajoutez un webhook vers `https://…workers.dev/webhook/stripe`, pour `checkout.session.completed` et `checkout.session.async_payment_succeeded`.
3. Enregistrez son secret `whsec_…` :

```powershell
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Le site ajoute la référence au lien avec [`client_reference_id`](https://docs.stripe.com/payment-links/url-parameters).

### C. Avec un autre prestataire, par Make.com

Le site ajoute `?reference=…` au lien de paiement. Le prestataire doit la renvoyer dans sa notification. Sans cela, l'automatisation est impossible.

1. Choisissez un secret long et aléatoire :

```powershell
npx wrangler secret put RELAY_SECRET
```

2. Dans Make, créez un scénario : **Webhook** (reçoit la notification), **vérification** (interrogez l'API du prestataire pour confirmer la transaction), puis **HTTP**.
3. Le module HTTP envoie un `POST` à `https://…workers.dev/webhook/signe` avec ce corps exact :

```json
{"reference":"LA_REFERENCE","amount":150,"currency":"USD","status":"paid"}
```

4. Ajoutez deux en-têtes : `X-Timestamp`, l'heure Unix en secondes, et `X-Signature`, le HMAC-SHA256 en hexadécimal de `X-Timestamp`, un point, puis le corps. Dans Make, c'est la fonction `sha256(texte; "hex"; secret)`.

Ne supprimez pas l'étape de vérification : sans elle, n'importe qui pourrait simuler un paiement.

### D. Être prévenu (facultatif)

Créez un webhook Make qui vous envoie un email, puis enregistrez son adresse :

```powershell
npx wrangler secret put ALERT_URL
```

| Message reçu | À faire |
| --- | --- |
| `annonce-publiee` | Relire l'annonce, programmer la newsletter et les réseaux si la formule les prévoit |
| `calculateur-deja-pris` | Deux achats simultanés : proposer un autre calculateur ou rembourser |
| `montant-insuffisant` | Vérifier le prix du lien de paiement |
| `paiement-sans-commande` | Commande de plus de sept jours, ou paiement fait sans passer par la page |

### E. Relier le site

Dans `.github/workflows/build-for-hostinger.yml`, remplissez `NEXT_PUBLIC_ADS_API_URL` et les trois `NEXT_PUBLIC_CHECKOUT_…_URL`. Ces adresses sont publiques. Une formule sans lien garde la commande par email.

## Essayer sans argent réel

Avec les clés de test de Stripe, passez `ALLOW_TEST_PAYMENTS` à `"true"` dans `wrangler.toml` et redéployez. Attention : l'annonce d'essai paraît vraiment sur le site. Supprimez-la ensuite de `active-ads.json` et remettez `"false"`.

Les tests automatiques n'appellent aucun service réel :

```powershell
npm test
```

## Ajouter ou retirer une annonce à la main

Modifiez `content/sponsors/active-ads.json` sur GitHub. Pour retirer une annonce tout de suite, passez `status` à `"expired"`. `"targetToolSlug": "all"` l'affiche sur tous les calculateurs qui n'ont pas leur propre sponsor.

```json
[
  {
    "id": "ad-client-2027-01",
    "advertiserName": "Nom de la société",
    "headline": "Texte de l'annonce, 90 caractères au maximum",
    "ctaText": "En savoir plus",
    "targetUrl": "https://www.exemple.com/",
    "targetToolSlug": "pret-immobilier",
    "region": "FR",
    "status": "active",
    "expiresAt": "2027-02-15"
  }
]
```

Ce fichier est public : n'y mettez ni email, ni prix, ni nom de personne.
