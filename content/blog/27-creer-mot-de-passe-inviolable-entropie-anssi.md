---
title: "Comment créer un mot de passe inviolable en 2026 : entropie et gestionnaires recommandés"
seoTitle: "Créer un mot de passe inviolable : le guide"
slug: creer-mot-de-passe-inviolable-entropie-anssi
excerpt: "La longueur compte plus que les symboles. Comprendre l'entropie, choisir entre mot de passe et phrase, et sélectionner un bon gestionnaire."
publishedAt: 2027-01-24
category: Sécurité
regions: [france, suisse, quebec]
readingTime: 5
relatedTools: [mot-de-passe, compteur-mots]
affiliateCategory: cybersecurite
faq:
  - question: "Quelle longueur choisir pour un mot de passe ?"
    answer: "Au moins 12 caractères tirés au hasard pour un compte ordinaire et 15 ou plus pour un compte important. Si vous le retenez de tête, préférez une phrase de six ou sept mots choisis au hasard."
  - question: "Faut-il changer ses mots de passe tous les trois mois ?"
    answer: "Non, pas sans raison pour un compte personnel. Changez-le immédiatement en cas de fuite, de doute ou de partage. Les changements forcés poussent souvent à choisir des variantes faciles à deviner."
  - question: "Un gestionnaire de mots de passe est-il sûr ?"
    answer: "Il est bien plus sûr que la réutilisation du même mot de passe. Protégez-le par une phrase longue et unique, activez la double authentification et conservez les codes de secours hors ligne."
---
Aucun mot de passe n'est inviolable au sens strict. Mais il peut être si coûteux à deviner que personne n'essaiera. Cette résistance se mesure : on l'appelle l'entropie. La comprendre permet d'arrêter les recettes inutiles et de se concentrer sur ce qui marche.

## Pourquoi « P@ssw0rd2026! » est un mauvais choix

Ce mot de passe contient une majuscule, des chiffres et des symboles. Il compte 13 caractères. Beaucoup de sites l'accepteraient. Il est pourtant très faible, car les logiciels d'attaque ne testent pas les combinaisons au hasard. Ils commencent par les mots courants, les prénoms, les dates et les remplacements habituels comme « @ » pour « a ».

Un mot de passe solide doit être **long** et **imprévisible**. Le deuxième critère est le plus oublié.

## L'entropie expliquée simplement

L'entropie se compte en bits. Chaque bit ajouté double le nombre d'essais nécessaires.

> Entropie = nombre de caractères × log₂(taille de l'alphabet)

Cette formule n'est valable que si les caractères sont tirés **au hasard**.

| Longueur | Minuscules (26) | Lettres et chiffres (62) |
|---|---|---|
| 8 | 38 bits | 48 bits |
| 10 | 47 bits | 60 bits |
| 12 | 56 bits | 71 bits |
| 14 | 66 bits | 83 bits |
| 16 | 75 bits | 95 bits |

Passer de 12 à 16 caractères ajoute 24 bits, soit environ 15 millions de fois plus d'essais. Ajouter un symbole à la fin d'un mot connu n'apporte presque rien.

### Ce que cela représente en temps

Voici la durée moyenne pour un attaquant capable de tester dix milliards de combinaisons par seconde sur des données volées.

| Entropie | Durée moyenne |
|---|---|
| 40 bits | Moins d'une minute |
| 50 bits | Environ 16 heures |
| 60 bits | Près de 2 ans |
| 70 bits | Environ 1 900 ans |
| 80 bits | Près de 2 millions d'années |

Ce sont des ordres de grandeur. La vitesse dépend du matériel et de la façon dont le site protège ses données. Le [testeur de mot de passe](/mot-de-passe) fait cette estimation dans votre navigateur, sans rien envoyer. Par prudence, n'y tapez pas un mot de passe que vous utilisez : testez un exemple construit de la même manière.

## Ce que recommandent les autorités

En France, l'ANSSI a publié avec la CNIL un guide sur les mots de passe et l'authentification à plusieurs facteurs. Ses recommandations lient la longueur au niveau de sensibilité.

| Niveau de sensibilité | Longueur minimale | Entropie équivalente |
|---|---|---|
| Faible à moyen | 9 à 11 caractères | Environ 65 bits |
| Moyen à fort | 12 à 14 caractères | Environ 85 bits |
| Fort à très fort | 15 caractères ou plus | 100 bits ou plus |

Ces repères supposent un alphabet de 90 caractères, avec des symboles. Pour les usages les plus sensibles, le guide recommande aussi l'authentification à plusieurs facteurs. Il conseille en outre de ne pas imposer de changement périodique sur les comptes non sensibles.

De son côté, la CNIL retient un niveau de **80 bits** lorsque le mot de passe est la seule protection. Pour un tirage au hasard de lettres et de chiffres, cela correspond à 14 caractères.

## Mot de passe ou phrase de passe ?

Une phrase composée de mots tirés au hasard est plus facile à retenir. Avec une liste de 7 776 mots, chaque mot apporte 12,9 bits.

| Nombre de mots | Entropie |
|---|---|
| 4 | 52 bits |
| 5 | 65 bits |
| 6 | 78 bits |
| 7 | 90 bits |

Les mots doivent venir du hasard, par exemple avec des dés. Une citation, un refrain ou un proverbe ne convient pas : ces phrases figurent déjà dans les listes d'attaque.

La phrase de passe convient aux deux ou trois secrets que vous devez vraiment mémoriser : ordinateur, messagerie, gestionnaire. Pour tout le reste, laissez un outil générer et retenir.

## Le gestionnaire de mots de passe

Vous avez probablement plus de cinquante comptes. Personne ne retient cinquante secrets différents. La réutilisation est donc le vrai danger : une fuite sur un petit site ouvre la porte de votre messagerie.

Un gestionnaire crée un mot de passe unique pour chaque compte et le remplit à votre place. Il refuse aussi de le saisir sur une fausse adresse, ce qui protège contre l'hameçonnage.

### Comment le choisir

1. **Chiffrement sur votre appareil** : l'éditeur ne peut pas lire vos données.
2. **Audits indépendants** publiés et récents.
3. **Double authentification** pour ouvrir le coffre.
4. **Export possible** de vos données, pour changer d'outil.
5. **Compatibilité** avec votre téléphone et votre navigateur.

Trois familles existent. Les logiciels libres stockés sur votre appareil, comme **KeePass**, dont une version a été certifiée par l'ANSSI, demandent un peu plus de gestion. Les services synchronisés, comme **Bitwarden** ou **1Password**, sont plus pratiques sur plusieurs appareils. Les outils intégrés à votre téléphone ou à votre navigateur restent une solution correcte pour commencer.

Nous citons ces noms comme exemples, sans partenariat ni classement.

## La double authentification et les clés d'accès

Même un excellent mot de passe peut être volé par un faux site. Activez une deuxième vérification, en commençant par la messagerie, la banque et les réseaux sociaux. Une application de codes est préférable au SMS. Une clé physique offre une protection encore meilleure.

Les **clés d'accès**, appelées aussi passkeys, remplacent progressivement le mot de passe. Rien n'est à retenir et elles résistent à l'hameçonnage. Acceptez-les quand un service sérieux les propose.

## Le plan en trente minutes

1. Installez un gestionnaire et créez une phrase de six ou sept mots.
2. Changez le mot de passe de votre messagerie principale.
3. Activez la double authentification sur ce compte.
4. Faites de même pour la banque.
5. Remplacez les autres au fil de vos connexions.
6. Rangez les codes de secours sur papier, en lieu sûr.

La messagerie passe en premier, car elle permet de réinitialiser tous les autres comptes. Si vous ne faites qu'une chose aujourd'hui, faites celle-là.
