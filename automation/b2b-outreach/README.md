# Prospection B2B de MonKalkulo

Outil local qui envoie une séquence de trois emails à des prospects professionnels. Il n'a aucun lien avec le site : rien de ce dossier n'est compilé dans `out/`.

Par défaut, il **simule** : il affiche les emails sans rien envoyer.

| Étape | Quand | Contenu | Statut ensuite |
| --- | --- | --- | --- |
| 1 | J0 | Présentation de l'offre (150 USD par mois ou 75 USD) | `active` |
| 2 | J+4 | Relance courte | `active` |
| 3 | J+9 | Clôture, demande du bon interlocuteur | `completed` |

Le script ne reste pas allumé : il faut le lancer une fois par jour. Il envoie ce qui est dû, puis s'arrête.

## À lire avant le premier envoi réel

**Aucun outil ne supprime tous les risques.** Le site et les mots de passe sont isolés. En revanche, `partenariats@monkalkulo.com` utilise le même domaine que `contact@monkalkulo.com` : si beaucoup de destinataires signalent vos messages comme indésirables, tout le domaine en souffre, y compris `contact@`. Une adresse secondaire sépare les boîtes, pas la réputation. Pour une vraie séparation, il faut un autre nom de domaine réservé à la prospection.

**Le domaine est récent.** Hostinger réduit les envois des nouveaux domaines et [déconseille la prospection à froid au début](https://www.hostinger.com/support/hostinger-mail-sending-limit-for-newly-registered-domains/). Commencez par 3 à 5 prospects par jour, choisis un par un. Le plafond de 25 est une limite, pas un objectif.

**La loi dépend du pays du destinataire.** Ces repères ne remplacent pas l'avis d'un juriste :

| Pays | Règle à connaître |
| --- | --- |
| France | En B2B, [possible sans accord préalable](https://www.cnil.fr/fr/communication-electronique-quelles-regles) si l'offre concerne la profession du destinataire, qu'il est informé et peut s'opposer facilement |
| Suisse | La publicité de masse automatisée [exige un accord explicite](https://www.bakom.admin.ch/en/when-is-mass-sending-allowed) |
| Canada, Québec compris | Accord nécessaire. Il peut être [implicite](https://crtc.gc.ca/eng/com500/guide.htm) si la personne a publié elle-même son adresse, sans refuser les sollicitations, et que l'offre concerne sa fonction. Gardez la preuve |
| Autres pays | À vérifier avant d'écrire. Certains pays européens exigent un accord préalable |

Le script refuse donc les adresses en `.ch`, `.li`, `.ca` et `.quebec`. Il ne peut pas reconnaître une société suisse ou canadienne en `.com` : ce contrôle vous revient. Si vous avez ces accords, modifiez `OUTREACH_BLOCKED_TLDS`.

La [politique de confidentialité](https://monkalkulo.com/politique-de-confidentialite/#prospection) annonce des adresses professionnelles publiques ou reçues directement, trois messages au maximum et trois ans de conservation. Respectez ces engagements : supprimez les lignes plus anciennes, mais gardez la liste d'exclusion.

N'achetez pas de fichier d'adresses. Notez dans le CSV d'où vient chaque adresse : une colonne supplémentaire, par exemple `source`, est conservée par le script.

## 1. Créer partenariats@monkalkulo.com

1. Ouvrir [hPanel](https://hpanel.hostinger.com), puis **Emails** et le domaine `monkalkulo.com`.
2. Créer un compte email `partenariats`, avec un mot de passe long et unique.
3. Dans les réglages DNS du domaine email, vérifier que SPF, DKIM et DMARC sont actifs.
4. Ouvrir la boîte et envoyer un message à une adresse personnelle, pour vérifier qu'il n'arrive pas dans les indésirables.

Les noms des menus peuvent changer. Consultez cette boîte chaque jour : les réponses et les STOP y arrivent.

## 2. Préparer les fichiers

Commandes à lancer à la racine du projet, avec Node.js 22.6 ou plus récent :

```powershell
Copy-Item .env.example automation/b2b-outreach/.env
Copy-Item automation/b2b-outreach/data/prospects.example.csv automation/b2b-outreach/data/prospects.csv
```

Dans `automation/b2b-outreach/.env`, garder seulement les lignes `OUTREACH_…` et renseigner `OUTREACH_SMTP_PASS`. Sans vrai lien dans `OUTREACH_CALENDAR_URL`, la phrase sur le rendez-vous n'apparaît pas.

Dans `prospects.csv`, remplacer les exemples par vos prospects : `status` à `pending`, `last_step` à `0`, `last_sent_at` vide. Dans Excel, enregistrer en **CSV UTF-8**, puis fermer le fichier.

Git ignore `.env`, `prospects.csv`, `suppression-list.txt` et `logs/`. Ne forcez jamais leur ajout : ce dépôt est public.

## 3. Simuler

```powershell
npm run outreach
```

Relire chaque message. Rien n'est envoyé et aucun fichier n'est modifié.

## 4. Envoyer

1. Mettre uniquement **votre propre adresse** dans `prospects.csv`.
2. Passer `OUTREACH_DRY_RUN` à `"false"` dans `automation/b2b-outreach/.env`.
3. Lancer la même commande et vérifier le message reçu.
4. Ajouter quelques vrais prospects, puis relancer une fois par jour.

```powershell
npm run outreach
```

Une session de 25 emails dure environ 35 minutes, à cause des pauses de 45 à 120 secondes. **Ctrl + C** l'arrête proprement. Remettre ensuite `OUTREACH_DRY_RUN` à `"true"` évite un envoi involontaire.

À la moindre erreur du serveur, la session s'arrête. Vérifier le dossier « Envoyés » et le journal dans `logs/` avant de relancer.

## 5. Arrêter un prospect

Le script relit les fichiers juste avant chaque message. Un changement enregistré s'applique donc immédiatement, même pendant une session.

- **Il répond :** mettre son `status` à `replied` dans `prospects.csv`, enregistrer et **fermer Excel**.
- **Il répond STOP :** mettre `unsubscribed` et ajouter son adresse dans `data/suppression-list.txt`, une par ligne. Gardez cette liste pour toujours : elle évite de le recontacter avec un futur fichier. `@societe.com` exclut toute une société.

Le script **ne lit pas** la boîte de réception. Regardez les réponses avant chaque lancement.

## 6. Option : GitHub Actions, dans un dépôt privé

Le dépôt du site est **public** : n'y mettez ni prospects, ni tâche d'envoi, car les journaux des tâches y seraient visibles par tous. L'envoi depuis votre ordinateur reste le plus simple et le plus sûr.

Pour automatiser malgré tout :

1. Créer un **nouveau dépôt privé** et y copier `automation/`, `lib/`, `package.json` et `package-lock.json`.
2. Ne pas y copier `.github/` : ses tâches publient le site.
3. Y copier `github-actions.example.yml` sous le nom `.github/workflows/outreach.yml`.
4. Dans **Settings > Secrets and variables > Actions**, créer le secret `OUTREACH_SMTP_PASS`.
5. Ajouter `prospects.csv` et `suppression-list.txt`, ce dernier même vide.
6. Lancer la tâche à la main en simulation, puis avec l'envoi réel.

La tâche ne démarre que dans un dépôt privé. Elle n'a pas d'horaire automatique : une personne doit lire les réponses avant chaque envoi.

## Protections

- 25 emails par jour au maximum, même si le script est relancé (jour compté en heure UTC).
- Une seule session à la fois, et pas deux messages à une adresse en double.
- Adresses vérifiées, liste d'exclusion, adresses inexistantes exclues automatiquement.
- CSV remplacé en une fois après chaque envoi, sans risque de fichier à moitié écrit.
- Connexion toujours chiffrée, mot de passe jamais affiché ni journalisé.
- Texte brut, sans pixel de suivi ni pièce jointe.

Les journaux contiennent des adresses : supprimez-les quand ils ne servent plus.
