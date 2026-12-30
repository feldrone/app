# PROGRESS — FEL DRONE, finalisation (SPEC_FINAL.md)

Branch de travail : `arena/01a0b0ac-app` · base vérifiée : `901fefa` (BASE_OK) · une PR unique vers `main` à la fin (PR #8 existante, brouillon jusqu'au rapport final).
Règle : ne cocher qu'après vérification (commande, fichier, test). Reprendre à la première case non cochée après interruption.

## Section 2 — avant de coder

- [x] `git fetch` + `merge FETCH_HEAD` + `merge-base --is-ancestor 901fefa HEAD` → BASE_OK
- [x] Lecture README.md, docs/BACKEND.md, docs/DEPLOYMENT-PROTOCOL.md, SECURITY_BASELINE.md, `git log 59fbd8f..901fefa`
- [x] `docs/SPEC_FINAL.md` = copie intégrale du document propriétaire
- [x] `docs/PROGRESS.md` créé (cases par point + tableau Fait/Partiel/Manquant en phase 0)
- [x] Commit + push de ces deux fichiers

## Section 3 — règles permanentes (rappel à chaque phase)

- [ ] Contenus : rien d'inventé ; pas de donnée = pas de ligne ; jamais « à compléter » ; jamais pilote « certifié » ; « Sur devis » ×1/page ; thermo/agri retirées ; pas de nouvelle photo stock ; aucune image militaire
- [ ] Style : composants existants, coins droits, filets fins, zéro effet, mobile 360 px, clavier, focus
- [ ] Technique : i18n complet FR/EN/AR via types.ts + content.*.ts ; check-i18n mis à jour avec commentaire si un nombre change ; routeur maison + sitemap ; racine générée non commitée ; zéro dépendance npm ; API : honeypot, rate-limit, 503 prod sans base conservés ; CSP Report-Only ; aucun secret

## Phase 0 — nettoyage et état des lieux

- [x] `public/brand-review/` et `public/partner-brand-review/` déplacés vers `docs/identity-review/` (git mv)
- [x] Chemins corrigés : `scripts/identity-stamp.mjs`, `generate.py`
- [x] Middleware `serve-brand-review` supprimé de `vite.config.ts` (plus de redirection dev `/` → cachet)
- [x] `dist/` vérifié sans ces dossiers après build
- [x] `npm ci` + contrôles Méthode : résultat de départ noté ci-dessous
- [x] Tableau Fait/Partiel/Manquant initial dans ce fichier
- [x] `src/data/features.ts` créé (réponses section 0 + date) ; `OWNER_SENSOR_INPUTS` piloté par features.ts
- [x] Commit + push + PROGRESS mis à jour — `f66a9b0` (déplacements) + `5e1f9cb` (chemins, features.ts, gates)

## Phase 1 — assistant de projet `ProjectWizard`

- [x] Composant unique `ProjectWizard` (modale + intégré `/devis`), ouvert par tous les CTA « Demander un devis » — `src/components/ProjectWizard.tsx` + `WizardHost.tsx` (monté une fois dans `App.tsx`) + `src/utils/wizard.ts` ; CTA câblés : en-tête (bureau + feuille mobile), héros, cartes service accueil, page/index services, détail service, résultat de l'assistant de choix, FAQ, barre mobile, à propos, contact ; pré-remplissage par `apiValue` canonique (et `PENDING_SERVICE_KEY` sur `/devis`). Tuiles accueil : phase 3
- [x] Étapes 1→8 conformes au tableau (champs, max, requis) ; maintenance : étape 2 lieu du drone, étape 4 modèle + panne — 7 étapes visibles aujourd'hui : l'étape 7 (mot de passe) est construite mais invisible tant que les variables Supabase sont absentes (`src/lib/accounts.ts`), conformément à la section 0 (COMPTES_CLIENTS = oui, activation par les clés). Limites : nom projet 256, lieu 512, période 256, description 15–2000, budget = liste fermée de `features.ts`, e-mail 120, société 120, NIF/RC 40, nom/prénom 80
- [x] Boutons Annuler/Retour/Suivant/Envoyer ; croix, Échap, focus piégé (Tab et Tab+Maj cyclent dans le panneau), fond bloqué (`body.overflow`), plein écran mobile (`items-stretch`, carte centrée dès `sm:`) ; Entrée = Suivant, focus rendu au bouton ouvrant à la fermeture
- [x] « Étape n sur N » + filet de progression (un segment par étape visible) ; brouillon `sessionStorage` (`fel-drone:wizard-draft`, mot de passe et honeypot exclus) avec note « Brouillon restauré. » ; récapitulatif à la dernière étape avec bouton « Modifier » par ligne
- [x] Case consentement obligatoire + lien « Données personnelles » → nouvelle page `/donnees-personnelles` (route, `App.tsx`, `usePageMeta`, dictionnaires FR/EN/AR, `public/sitemap.xml`) ; CGU/CGV absentes : aucun texte fourni (phase 10, gabarits)
- [x] Succès = référence (8 premiers caractères de l'`id` renvoyé par l'API) ; 404/405/503/réseau = état hors-ligne avec e-mail pré-rempli + WhatsApp (rien n'est envoyé à la place du visiteur) ; 429 et autres = état erreur avec « Retour »
- [x] Fenêtre « Être rappelé » — `src/components/CallbackModal.tsx` : créneau matin/après-midi (requis), prénom, nom, téléphone, e-mail facultatif, service facultatif, consentement ; `POST /api/quote` avec `type: "callback"` ; entrées sur `/devis` (carte des canaux) et `/contact` (rangée de CTA)
- [x] API : `type` (quote/callback/support/rental/purchase/training/pilot/job/notify/withdrawal), requis par type côté serveur, champs facultatifs, `clean()` conserve les retours à la ligne, service inconnu refusé, type dans l'e-mail, `GET /api/quote-requests?type=`, anciens envois OK, un test par type — vérifié : `npm run test:api` vert, 19 assertions types/filtres/multiligne
- [x] i18n FR/EN/AR complet du wizard (`296ccc8`) + clé `serviceErr` ajoutée aux trois dictionnaires ; aucun compte du `check-i18n` à modifier (le script ne compte pas les clés du wizard) — `npm run check:i18n` ✓
- [x] Gates Méthode verts ; commit + push + PROGRESS — `18be3ff` (API + tests), `6e308e6` (dates), `296ccc8` (i18n wizard), `7af1833` (`/donnees-personnelles`), `ccf7a26` (wizard + câblage), `fd242d0` (focus/plein écran)

## Phase 2 — `/admin`

- [x] Page `/admin` : aucun lien sur le site (aucun menu, aucun pied de page, absent de `allPaths()` donc absent du sitemap), `noindex` via `usePageMeta`, jeton saisi puis gardé dans `sessionStorage` (`fel-drone:admin-token`) et envoyé en `Authorization: Bearer` — jamais en query string. Vérifié en direct : `?token=` → 401, jeton faux → 401, sans jeton → 401
- [x] Liste + recherche locale + filtres type/statut (paramètres serveur `?type=&status=`) ; fiche détail (tous les champs présents, libellés traduits, budget et créneau traduits) ; changement de statut par `PATCH /api/quote-requests` existant. Correction serveur associée : les filtres sont appliqués AVANT la limite (`ADMIN_SCAN_LIMIT = 500`), sinon `?limit=1&type=callback` répondait « 0 demande » — 2 tests ajoutés, `npm run test:api` vert ; essai en direct : PATCH → `scheduled` persisté avec `updatedAt`, puis `?status=scheduled` → 1 résultat
- [x] Export CSV construit dans le navigateur (BOM UTF-8, séparateur point-virgule non : virgule standard, cellules entre guillemets) ; toute cellule commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot est préfixée par une apostrophe ; en-têtes = noms de champs bruts (artefact de données, stable quelle que soit la langue) ; nom de fichier `fel-drone-demandes-AAAA-MM-JJ.csv`
- [x] Messages clairs 401 (jeton refusé + bouton « Quitter »), 429 (trop de tentatives, 15 minutes), 503 (stockage injoignable : rien n'est affiché, pas de registre « vide »), réseau/autre (serveur muet) — textes FR/EN/AR dans `routes.admin`
- [x] Gates ; commit + push + PROGRESS — `1c96f0b` (i18n admin), `89de7f4` (correction API + tests), `bd9d1b5` (page `/admin`) ; typecheck ✓, check:i18n ✓, test:api ✓ ALL PASSED, build ✓ 617,00 kB (gzip 193,04 kB)

## Phase 3 — accueil et menu

- [ ] Bloc « Que voulez-vous faire ? » : 5 tuiles selon section 0 (formation invisible si FORMATION=non) + téléphone + « Écrivez-nous »
- [ ] Barre de confiance : faits déjà publiés seulement ; emplacements note Google + certification invisibles si vides
- [ ] Deux offres (Inspection de bâtiment / Suivi de terrain) avec « Devis express » + « Être rappelé »
- [ ] `src/data/site.ts` : logos clients, avis, bandeau annonce — composants prêts, invisibles si vides ; phrases du bloc Transparence dépendantes des données
- [ ] Tuiles compactes en tête de Prestations / Location / Boutique / Support
- [ ] Menu : Prestations (déroulant secteurs+prestations), Location, Boutique, Formation, Support, À propos, « Demander un devis » ; liens seulement si page active ; anciennes entrées → pied de page ; ancres `/#equipement`, `/#demonstration` conservées dans les données ; pas de sélecteur de pays
- [ ] Accueil mobile : un bloc ajouté = un bloc remplacé/compacté (budget hauteur)
- [ ] Gates ; commit + push + PROGRESS

## Phase 4 — prestations, tarifs, couverture

- [ ] `src/data/prestations.ts` (secteurs, catégories, `requires` T/C/PV/I/TH/MS ; T et C toujours actifs)
- [ ] Pages `/prestations/[secteur]` : titre + « Commander maintenant », rangée icônes secteurs, ≤6 mises en avant, liste par catégorie, « Une question ? », chaque prestation ouvre l'assistant pré-rempli
- [ ] Secteur < 3 prestations visibles = masqué, URL → `/services`
- [ ] Catalogue industrie sur `/services` (fenêtre courte + « Demander un devis »), pas de catégorie Défense
- [ ] « Autre » ouvre l'assistant
- [ ] `src/data/prices.ts` vide ; lignes « à partir de » seulement si prix + capacité active (10 entrées prévues)
- [ ] `/guide` : 3 étapes + grille par type (types actifs seulement) + « Commander maintenant »
- [ ] `src/data/coverage.ts` (El Tarf) ; section « Près de chez vous » ; page `/zones/[wilaya]` sans texte local inventé
- [ ] Gates ; commit + push + PROGRESS

## Phase 5 — support

- [ ] `/support` : « Je suis déjà client » (scroll formulaire) + « Je découvre vos services » (assistant)
- [ ] « Votre demande concerne » : Prestation / Location / Formation (selon section 0), sujets listés par branche
- [ ] Formulaire nom, téléphone, e-mail, référence facultative, message → `type: support` ; lien FAQ
- [ ] Gates ; commit + push + PROGRESS

## Phase 6 — location

- [ ] Mention réglementaire sur chaque page location ; supervision opérationnelle partout
- [ ] `/location` : accroche + « Choisir mon drone » ; prix seulement si donné ; offre mise en avant ; avantages depuis données ; « Les meilleures locations » (3) + « Voir tous les drones » ; « Comment ça marche » 4 pas ; témoignage seulement si donné ; tableau « Louer ou acheter » lignes vraies seulement
- [ ] `/location/drones` : cartes (nom, badge, prix, apport, catégorie, assurance) ; « En précommande » + Précommander/Me prévenir (`notify`) ; demande autre modèle ; grille accessoires
- [ ] `/location/[id]` : fil d'Ariane, photo, pack, présentation, avantages, formules, caractéristiques dépliables, casse/remplacement, accessoires, FAQ (questions répondues seulement), autres locations
- [ ] Réservation : drone ou « Conseillez-moi », dates, durée, accessoires, wilaya, coordonnées, case supervision, conditions si existantes → `type: rental`
- [ ] `src/data/fleet.ts` vide + `fleet.example.ts` dev seulement (noms « Exemple ») ; flotte vide = démarche + formulaire sans cartes
- [ ] Gates ; commit + push + PROGRESS

## Phase 7 — boutique

- [ ] `/boutique` : 3 catégories ; cartes (photo, nom, prix si existe, disponibilité) ; fiche produit ; « Demander ce produit » (`purchase`) ; ni panier ni paiement ; mention réglementaire
- [ ] `src/data/products.ts` ; vide = « Dites-nous ce que vous cherchez » + formulaire
- [ ] Gates ; commit + push + PROGRESS

## Phase 8 — réglementation et formation

- [ ] `/reglementation` toujours visible : les 3 faits uniquement + lien joradp.dz
- [ ] `/formation` invisible (FORMATION=non) mais construite : `src/data/training.ts` + exemple commenté ; champs seulement si remplis ; « Demander un devis » / « Être rappelé » ; blocs supplémentaires seulement avec données ; pas d'accompagnement autorisations sans confirmation
- [ ] Assistant formation 5 étapes → `type: training`
- [ ] Gates ; commit + push + PROGRESS

## Phase 9 — comptes et Mon espace

- [ ] Supabase REST (anon seulement) ; sans variables : pas de « Se connecter », assistants fonctionnels sans compte
- [ ] Connexion en-tête ; mot de passe oublié + page nouveau mot de passe ; « Vous avez déjà un compte ? » à l'étape e-mail ; étape 7 création ; coordonnées pré-remplies
- [ ] `/mon-espace` : mes demandes (référence, date, type, statut libellés), mes locations, déconnexion ; noindex
- [ ] `GET /api/my-requests` vérifie le jeton (`/auth/v1/user`), renvoie seulement les demandes de l'utilisateur ; `POST /api/quote` déduit `userId` du jeton (jamais du navigateur) ; test Supabase simulé (isolement entre utilisateurs)
- [ ] `vercel.json` : `connect-src https://*.supabase.co` + `Authorization` dans CORS
- [ ] Gates ; commit + push + PROGRESS

## Phase 10 — pied de page, autres pages, juridique

- [ ] Pied de page 4 colonnes ; réseaux/avis/garantie seulement avec données
- [ ] `/rejoindre` (type pilot) ; `/recrutement` (`src/data/jobs.ts` + candidature spontanée type job)
- [ ] `/blog` construit, absent menu+sitemap tant que vide, aucun article inventé
- [ ] « Données personnelles » factuelle (loi 18-07 modifiée 25-11) + « Cookies » réelle, pas de bandeau sans traceur
- [ ] `src/data/legal/` gabarits CGU/CGV/conditions location/retrait (`withdrawal`), invisibles sans texte, aucune clause rédigée
- [ ] Gates ; commit + push + PROGRESS

## Phase 11 — enveloppe

- [x] ENVELOPPE vide → rien à construire (décision notée)

## Phase 12 — finitions

- [ ] Reprise point par point de SPEC_FINAL avec statut + preuve dans ce fichier
- [ ] SEO : titles/descriptions FR/EN/AR, canonical, sitemap, JSON-LD cohérents ; noindex `/admin` + `/mon-espace`
- [ ] Vérifications : 360 px, RTL, clavier, rechargement direct de chaque URL, formulaires (succès/validation/429/503/hors-ligne), poids bundle avant/après
- [ ] README.md + docs/BACKEND.md mis à jour
- [ ] `docs/A_REMPLIR.md` en arabe simple (variables Vercel pas à pas, Supabase/SMTP/domaine, données à remplir fichier+champ+exemple, attentes README, textes juriste, hébergement Hobby non commercial)
- [ ] Rapport final en arabe (Fait/Partiel/Manquant, commandes, branche, SHA, lien PR, non testé, écrans à vérifier mobile FR+AR)
- [ ] PR unique vers `main` (owner fusionne)

---

## Tableau Fait / Partiel / Manquant (initial, phase 0)

| Point | Statut | Preuve / note |
|---|---|---|
| Base 901fefa + PR #8 | Fait | `merge-base --is-ancestor` → BASE_OK |
| Assistant de choix de service (existant) | Fait | `src/components/ServiceFinder.tsx` (C9/V13) |
| Barre d'actions mobile (existante) | Fait | `src/components/MobileActionDock.tsx` |
| Bloc « Transparence » (existant) | Fait | section transparence accueil ; phrases à rendre data-driven (phase 3) |
| Méthode 8 étapes (existante) | Fait | `src/components/Method.tsx` |
| FAQ (existante) | Fait | dictionnaires `faq.items` |
| Formulaire devis + secours hors-ligne (existant) | Fait | `QuoteForm.tsx` + fallback e-mail/WhatsApp (B2/C9) |
| `public/brand-review` hors du site | Fait | `docs/identity-review/` (git mv), middleware vite supprimé, dist vérifié |
| `src/data/features.ts` | Fait | réponses section 0 + date 2026-12-30 ; `OWNER_SENSOR_INPUTS` en dérive |
| ProjectWizard + types API | Fait | API 10 types testée (`18be3ff`) ; wizard 8 étapes + modale rappel + `/devis` intégré + CTA câblés (`ccf7a26`, `fd242d0`) ; i18n FR/EN/AR (`296ccc8`) ; étape mot de passe invisible sans clés Supabase |
| `/donnees-personnelles` | Fait | page factuelle FR/EN/AR + sitemap (`7af1833`) |
| `/admin` | Fait | registre privé : jeton Bearer, filtres type/statut, recherche, détail, PATCH statut, CSV neutralisé ; absent du sitemap, noindex (`bd9d1b5`) |
| Tuiles accueil + menu | Manquant → phase 3 | — |
| Prestations/secteurs, prices, guide, zones | Manquant → phase 4 | — |
| `/support` | Manquant → phase 5 | — |
| Location (fleet vide) | Manquant → phase 6 | — |
| Boutique (products vide) | Manquant → phase 7 | — |
| `/reglementation`, `/formation` (invisible) | Manquant → phase 8 | — |
| Comptes Supabase, `/mon-espace` | Manquant → phase 9 | invisibles sans clés |
| Pages juridiques, blog, rejoindre, recrutement | Manquant → phase 10 | gabarits vides |
| Enveloppe | Fait (rien) | ENVELOPPE vide |
| A_REMPLIR.md + rapport final arabe | Manquant → phase 12 | — |

## Résultat des contrôles — départ (phase 0, après `npm ci`)

| Contrôle | Résultat |
|---|---|
| `npm run typecheck` | ✓ (après retrait du middleware : import `fs` devenu inutile, supprimé) |
| `npm run brand:check` | ✓ 17 fichiers vérifiés, 0 mis à jour |
| `npm run test:api` | ✓ ALL API TESTS PASSED |
| `npm run check:i18n` | ✓ FR/EN/AR complets, RTL, aucun placeholder, un seul n° RC (4/6/3 transparence · 7 besoins · 4 contextes · 8 wilayas) |
| `npm run build` | ✓ dist/index.html 544,75 kB (gzip 171,81 kB) — poids de référence avant phase 1 |
| `dist/` sans brand-review | ✓ contenu : 404.html, brand/, favicon.svg, index.html, robots.txt, sitemap.xml |

## Résultat des contrôles — fin de phase 1

| Contrôle | Résultat |
|---|---|
| `npm run typecheck` | ✓ |
| `npm run brand:check` | ✓ 17 fichiers vérifiés, 0 mis à jour |
| `npm run test:api` | ✓ ALL API TESTS PASSED (dont les 19 assertions de types/filtres/multiligne) |
| `npm run check:i18n` | ✓ FR/EN/AR complets, RTL, aucun placeholder, un seul n° RC |
| `npm run build` | ✓ dist/index.html 593,84 kB (gzip 186,43 kB) — contre 544,75 kB (gzip 171,81 kB) en phase 0 : +49 kB bruts pour le wizard, la modale de rappel et `/donnees-personnelles`. À surveiller en phase 12 (le formulaire plat `QuoteForm` reste monté sur l'accueil et `/contact`). |

Non vérifiable sans navigateur dans l'environnement de travail : le rendu réel des 8 étapes sur un téléphone (360 px), le comportement RTL en arabe et le cycle de focus. Ces écrans sont listés dans le rapport final pour vérification par le propriétaire.
