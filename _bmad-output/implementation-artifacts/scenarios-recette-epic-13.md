# Scénarios de recette — Épopée 13 : site multilingue (arabe, anglais)

**Produit :** Azzel · **Périmètre :** stories 13-1 → 13-8, plus l'en-tête mobile (menu hamburger) · **Date :** 2026-12-07
**Durée estimée :** 2 h à 2 h 30 (module par module, arrêt et reprise possibles)

Chaque module se teste indépendamment. Cochez au fur et à mesure et notez les écarts dans la colonne Observations du tableau final. Aucune connaissance du code n'est nécessaire. Pour les vérifications en arabe, un locuteur du comité est le bienvenu (module S10).

---

## 0. Préparation de l'environnement (10 min)

```bash
bash scripts/dev-db.sh up                 # Postgres local (port 54329)
bash scripts/dev-mail.sh up               # faux SMTP Mailpit — interface http://localhost:8026
pnpm -F @azzel/web db:migrate             # applique les migrations jusqu'à 0060
pnpm -F @azzel/web seed                   # édition de recette complète (coureurs, missions…)
```

Dans `apps/web/.env.local`, ajoutez ou vérifiez :

```bash
AZZEL_LANGUES_ACTIVES=fr,ar,en            # « en » et non « an »
AZZEL_ADMIN_EMAILS=orga@example.dz
```

Puis démarrez le site : `pnpm dev:web` (http://localhost:3000).

**Vérifications préalables :**
- [ ] `http://localhost:8026` répond.
- [ ] L'accueil `http://localhost:3000` s'affiche en français.
- [ ] `http://localhost:3000/ar` et `http://localhost:3000/en` s'affichent (pas de page 404).

**Comptes de test :**
- Coureur arabophone : `coureur-ar@example.dz` (parcours en arabe, connexion depuis `/ar`).
- Coureur anglophone : `coureur-en@example.dz` (parcours en anglais, connexion depuis `/en`).
- Coureur francophone : `coureur-fr@example.dz` (non-régression).
- Organisateur : `orga@example.dz`.

**Astuce :** le code de connexion arrive dans Mailpit (colonne « To »). Pour vider la file d'envoi des e-mails de notification : `pnpm -F @azzel/web emails:send`.

---

## S1 — Langues, adresses et sélecteur (story 13-1)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 1.1 | Ouvrir `/` | Page en français, adresse sans préfixe |
| 1.2 | Dans l'en-tête, choisir « العربية » | Adresse `/ar`, même page en arabe |
| 1.3 | Choisir « English » | Adresse `/en`, même page en anglais |
| 1.4 | Sur `/ar/parcours`, revenir au français | Adresse `/parcours` (la page reste la même) |
| 1.5 | Ouvrir `/xx/parcours` | Page introuvable (404), pas une page cassée |
| 1.6 | Ouvrir `/admin` et `/volontaires` | Toujours en français, sans sélecteur de langue proposé dans ces zones |

- [ ] S1 conforme — Observations : …………

## S2 — Écriture de droite à gauche et typographie arabe (story 13-2)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 2.1 | Ouvrir `/ar` | Mise en page en miroir : logo à droite, texte aligné à droite |
| 2.2 | Lire les dates, distances et numéros | Chiffres occidentaux (0-9), jamais ٠-٩ |
| 2.3 | Observer la police | Police arabe lisible (IBM Plex Sans Arabic), lettres liées, sans espacement artificiel |
| 2.4 | Logo de l'en-tête (ordinateur) | Version arabe « آيت عيسي / التظاهرة الرياضية » ; en thème sombre, version claire |
| 2.5 | Ouvrir `/en` | Logo anglais « SPORTS WEEKEND », mise en page de gauche à droite |

- [ ] S2 conforme — Observations : …………

## S3 — Vitrine en arabe (story 13-3)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 3.1 | Parcourir `/ar`, `/ar/parcours`, `/ar/region`, `/ar/retour-en-images`, `/ar/resultats` | Aucun texte d'interface en français (titres, boutons, libellés) |
| 3.2 | Vérifier les noms de lieux | آيت عيسي, غابة ياكوران, ملعب أقني لحوض, تيزي وزو |
| 3.3 | Vérifier le nom de l'événement | « تظاهرة آيت عيسي الرياضية » |
| 3.4 | Vérifier les noms d'épreuves | « الترايل الكبير لآيت عيسي », « سباق 28 كم », « سباق 13 كم » |
| 3.5 | Sur `/ar/region`, un contenu sans traduction | Texte français affiché de gauche à droite, isolé du reste de la page |

- [ ] S3 conforme — Observations : …………

## S4 — Parcours coureur en arabe (story 13-4)

**Précondition :** fenêtre de navigation privée.

| # | Action | Résultat attendu |
|---|--------|------------------|
| 4.1 | `/ar/connexion`, saisir `coureur-ar@example.dz` | Étape du code en arabe |
| 4.2 | Saisir un code faux | Message d'erreur en arabe |
| 4.3 | Saisir le bon code (Mailpit) | Arrivée sur l'espace coureur sous `/ar` |
| 4.4 | Remplir `/ar/inscription`, provoquer une erreur de champ (téléphone vide) | Message d'erreur en arabe, à côté du champ |
| 4.5 | Choisir une wilaya | Liste en arabe (ex. « 15 — تيزي وزو ») |
| 4.6 | Valider l'inscription | Fil d'étapes en arabe ; étape suivante sous `/ar` |
| 4.7 | Déposer la preuve de paiement (`/ar/preuve`) | Écran et messages en arabe |
| 4.8 | Ouvrir l'espace coureur, puis l'e-dossard (dossier validé par l'organisateur) | Écrans en arabe ; dossard en chiffres occidentaux |

- [ ] S4 conforme — Observations : …………

## S5 — E-mails coureurs en arabe (story 13-5)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 5.1 | Lancer `pnpm -F @azzel/web emails:preview` | Le terminal annonce les e-mails envoyés à Mailpit (21 avec l'anglais) |
| 5.2 | Ouvrir dans Mailpit un e-mail à objet arabe | Texte aligné à droite, logo arabe dans le bandeau vert, lieu « قرية آيت عيسي، ياكوران » |
| 5.3 | Dans le rappel de preuve arabe | Date en arabe avec chiffres occidentaux ; bouton puis lien de secours **en dessous** du bouton |
| 5.4 | Cliquer le bouton d'un e-mail arabe | Lien vers `/ar/espace-coureur` |
| 5.5 | Code de connexion demandé depuis `/ar/connexion` | E-mail du code en arabe, code lisible de gauche à droite |
| 5.6 | Même demande depuis `/connexion` (français) pour le compte arabe | E-mail du code en français |
| 5.7 | L'organisateur valide le dossier de `coureur-ar`, puis `emails:send` | E-mail « dossier validé » en arabe |
| 5.8 | Ouvrir un e-mail français | Identique à avant l'épopée |

- [ ] S5 conforme — Observations : …………

## S6 — Décharge et règlement traduits (story 13-6)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 6.1 | Sous `/ar/acceptations`, ouvrir le règlement | Texte arabe (15 articles) |
| 6.2 | Avant les cases à cocher | Mention « seule la version française fait foi » en arabe |
| 6.3 | Déplier « قراءة النص الفرنسي » | Texte français complet, de gauche à droite |
| 6.4 | Cocher et valider les deux documents | Acceptation enregistrée ; étape suivante en arabe |
| 6.5 | (Technique, psql) `SELECT decharge_version, decharge_locale, reglement_version, reglement_locale FROM coureur` pour ce compte | Versions françaises (`v2`, `v3`), langues `ar` |
| 6.6 | Même parcours en français | Aucune mention, documents en français, langues `fr` |

- [ ] S6 conforme — Observations : …………

## S7 — Contenus éditables par langue (story 13-7)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 7.1 | `orga@example.dz` → `/admin/contenus`, bloc « Région » | Onglets Français / العربية / English ; indicateur « traduction absente » |
| 7.2 | Onglet العربية : saisir titre et corps, enregistrer | Champ de saisie de droite à gauche ; indicateur « traduction présente » |
| 7.3 | Ouvrir `/ar/region` | Bloc en arabe, intégré à la page |
| 7.4 | Enregistrer la même traduction depuis un 2ᵉ onglet ouvert avant la 1ʳᵉ modification | Message de conflit (la version a changé), rien d'écrasé |
| 7.5 | Supprimer la traduction arabe | `/ar/region` retombe sur le français pour ce bloc |
| 7.6 | Vérifier `/region` en français | Inchangé |

- [ ] S7 conforme — Observations : …………

## S8 — Anglais (story 13-8)

| # | Action | Résultat attendu |
|---|--------|------------------|
| 8.1 | Parcourir `/en`, `/en/parcours`, `/en/region`, `/en/resultats` | Interface en anglais ; noms propres en latin (Agni Lhoudh stadium, Yakouren forest) |
| 8.2 | Connexion depuis `/en/connexion` avec `coureur-en@example.dz` | E-mail du code en anglais |
| 8.3 | Inscription, acceptations (`/en/acceptations`) | Règlement et décharge en anglais, mention « only the French version is binding », accès au français |
| 8.4 | Notification (validation par l'organisateur puis `emails:send`) | E-mail en anglais, logo anglais, liens `/en/…` |
| 8.5 | Retirer `en` de `AZZEL_LANGUES_ACTIVES`, redémarrer | `/en` n'est plus servi ni proposé dans le sélecteur |

- [ ] S8 conforme — Observations : …………

## S9 — En-tête mobile et non-régression française

**Précondition :** outils de développement, affichage mobile 390 px (ou un téléphone).

| # | Action | Résultat attendu |
|---|--------|------------------|
| 9.1 | Accueil en 390 px | En-tête : logo, codes de langue FR / ع / EN, bascule de thème soleil/lune en petit, bouton menu ☰ |
| 9.2 | Toucher ☰ | Panneau avec Parcours, La région, Retour en images, Résultats ; rubrique en cours marquée d'un filet cuivre |
| 9.3 | Choisir « La région » | Navigation, puis panneau refermé |
| 9.4 | Rouvrir le menu, toucher à côté ; puis rouvrir et appuyer sur Échap (clavier) | Le panneau se ferme dans les deux cas |
| 9.5 | Basculer le thème depuis le mobile | Les deux boutons restent visibles ; l'option active est remplie |
| 9.6 | Même chose sous `/ar` | Menu en miroir, libellés arabes |
| 9.7 | Écran large (≥ 960 px) | Pas de bouton ☰ ; navigation en ligne dans l'en-tête |
| 9.8 | Refaire un parcours d'inscription complet en français | Identique à avant l'épopée (textes, e-mails, documents) |

- [ ] S9 conforme — Observations : …………

## S10 — Relecture linguistique (story 13-9) — à faire par un locuteur du comité

| # | Action | Résultat attendu |
|---|--------|------------------|
| 10.1 | Relire les pages arabes (S3, S4) | Aucune faute ; ton adapté ; graphies des lieux validées |
| 10.2 | Relire les e-mails arabes (S5) | Idem |
| 10.3 | Relire la décharge et le règlement arabes (S6) | Traduction fidèle au français |
| 10.4 | Relire l'anglais (S8) | Idem |
| 10.5 | Consigner la relecture | Qui, quand, sur quelle version du site (commit), corrections demandées |

**L'arabe et l'anglais ne s'activent en production qu'après cette relecture consignée.**

- [ ] S10 conforme — Relecteur : ………… Date : ………… Version : …………

---

## Tableau de synthèse

| Module | Story | Statut | Observations |
|---|---|---|---|
| S1 — Langues, adresses, sélecteur | 13-1 | ☐ | |
| S2 — Droite à gauche, typographie | 13-2 | ☐ | |
| S3 — Vitrine en arabe | 13-3 | ☐ | |
| S4 — Parcours coureur en arabe | 13-4 | ☐ | |
| S5 — E-mails en arabe | 13-5 | ☐ | |
| S6 — Décharge et règlement traduits | 13-6 | ☐ | |
| S7 — Contenus éditables par langue | 13-7 | ☐ | |
| S8 — Anglais | 13-8 | ☐ | |
| S9 — En-tête mobile, non-régression fr | — | ☐ | |
| S10 — Relecture linguistique | 13-9 | ☐ | |
