# Cadrage 13.4 (éclaireur, 2026-12-01) — résumé fidèle

## Fichiers (apps/web/src/app/[lang]/), ~400 chaînes fr
connexion/{page.tsx (serveur), connexion-form.tsx (client, NETWORK_ERROR ~l.29), guide-inscription.tsx, parcours.ts}
inscription/{page.tsx (serveur ~36), inscription-form.tsx (client ~50)}
acceptations/{page.tsx (~25), acceptances-form.tsx (client ~29)}
preuve/{page.tsx (~52), preuve-form.tsx (client ~42), preuve-envoyee.tsx, tuto-paiement.tsx, rafraichir-apres-erreur.ts}
espace-coureur/{page.tsx, layout.tsx (metadata.title l.13), checklist-view.ts (« Fait », « Refusé », « Expirée », « À faire », BANDEAU_DOSSIER_VALIDE, compteurPieces), e-dossard/page.tsx}
Partagés : components/fil-etapes.tsx (aria-label l.43, LIBELLES_ETAPE, TEXTE_ETAT, href en dur l.125-185), components/assistance-button.tsx (« Appeler l'équipe », aussi utilisé par volontaires → garder défaut fr).
Données fr des modules : modules/inscriptions/domain.ts (statutAffiche l.436, libelleEpreuve l.459, FieldErrors l.536,705 ~35 chaînes, dont « Indique un délai entre ${MIN} et ${MAX}… »), numero-transaction.ts:18,28, proof-format.ts (non vérifié), service.ts ~l.1016-1134 libellés checklist (CHECKLIST_VALIDATION_EXPIREE, CHECKLIST_PREUVE_INDISPONIBLE) comparés par égalité de chaîne dans checklist-view.ts → passer par des codes.
edition.messageCloture : contenu éditable, hors dictionnaire (13.7).

## Erreurs
toApiError : modules/inscriptions/errors.ts:255-560, modules/iam/errors.ts (fin). Enveloppe {code, message, action} (packages/shared/src/error-envelope.ts). Codes existants : inscriptions.{invalid_fields,closed,dossier_valide,dossier_liste_attente,dossier_a_reprendre,…}, <prefix>.{invalid_body,body_too_large,unauthenticated,db_unavailable,internal_error}, acceptances.{both_required,no_coureur,documents_missing}, preuve.{format,numero_transaction_invalide,numero_transaction_deja_utilise,identique_refusee,acceptations_manquantes,too_large,no_coureur,no_edition}, iam.{rate_limited,email_invalid,code_invalid,code_exhausted,forbidden,unauthenticated,db_unavailable,db_misconfigured,ip_salt_misconfigured,email_send_failed,internal_error}.
fields : messages fr (errors.ts:256-263). Clients lisent error.message/action : connexion-form.tsx:69-72,284-285 ; inscription-form.tsx:184-186,707-709 ; acceptances-form.tsx:120-121,279-281 ; preuve-form.tsx:229,267-268,463-465. Pages serveur : envelope.error.message (acceptations/page.tsx:41-73).
Forme proposée : section `erreurs` dans les dictionnaires (fr = chaînes actuelles), helper libelleErreur(dict, code) avec repli `<prefix>.internal_error` ; API inchangée (message fr gardé pour apps/runners et tests) ; client affiche le libellé du code. Champs : codes de règle + params.

## Redirections
modules/iam/session.ts:64,106 redirect(CONNEXION_PATH), :111 redirect(homePathForRole(role)) ; constants.ts:38,42. Appelants requireRolePage('coureur') : preuve/page.tsx:39, espace-coureur/page.tsx:40, e-dossard/page.tsx:40, acceptations/page.tsx:39, inscription/page.tsx:47. /admin et /volontaires jamais préfixés.
app/api/auth/verify/route.ts:45-63 redirectTo serveur, via prochaineEtapeCoureurPourJeton (modules/inscriptions/prochaine-etape.ts:17-24) ; connexion-form.tsx:15-21 accepte redirectTo commençant par « / ».
<a href> en dur : preuve/page.tsx:77,111,159,181,222,226,251 ; acceptations/page.tsx:77,109,130,193 ; preuve-form.tsx:469,477,491 ; preuve-envoyee.tsx:57 ; espace-coureur/page.tsx:175 ; e-dossard/page.tsx:93,142,215 ; fil-etapes.tsx ; inscription/connexion (non comptés). fetch('/api/…') : jamais préfixés.

## account.locale
Pas de Drizzle : SQL brut, runner modules/inscriptions/migrate.ts:14-24 (ordre des dossiers : iam, inscriptions, missions, contenus, retour-images, chrono, tracking). Table créée modules/iam/migrations/0001_iam.sql ; dernière inscriptions 0050_telephone_assistance.sql ; numérotation à vérifier dans le runner. Compte créé/màj à la vérification du code : modules/iam/store.ts:315-325 (INSERT … ON CONFLICT DO UPDATE). Tests d'intégration insèrent account sans locale → défaut 'fr' NOT NULL + CHECK.

## Service worker
public/sw-coureur.js : VERSION v1, URL_SHELL='/espace-coureur/e-dossard' (l.32), estNavigationCoureur (l.45-47), pageHorsLigne() ~l.211-245 lang="fr" textes fr, numéro via ?assistance=. components/pwa-register-coureur.tsx:19-23 register('/sw-coureur.js?assistance=…', {scope:'/espace-coureur'}). next.config.ts:36-38 Service-Worker-Allowed: /espace-coureur. Monté par espace-coureur/layout.tsx:15-24. Tests : espace-coureur/sw-coureur.test.ts, lib/pwa-coureur.test.ts, next.config.test.ts.

## Tests sensibles
connexion/page.test.tsx, guide-inscription.test.tsx, inscription/page.test.tsx, cycle-de-vie.test.tsx, acceptations/page.test.tsx, preuve/{page,preuve-envoyee,tuto-paiement}.test.tsx, rafraichir-apres-erreur.test.ts, espace-coureur/{page.test.tsx,checklist-view.test.ts,sw-coureur.test.ts,e-dossard/page.test.tsx}, components/fil-etapes.test.tsx, modules/iam/iam.test.ts, app/api/auth/auth.test.ts, app/api/inscriptions/route.test.ts, modules/inscriptions/*.test.ts, intégration *.integration.test.ts.
