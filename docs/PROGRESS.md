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
- [ ] Commit + push + PROGRESS mis à jour

## Phase 1 — assistant de projet `ProjectWizard`

- [ ] Composant unique `ProjectWizard` (modale + intégré `/devis`), ouvert par tous les CTA « Demander un devis » (en-tête, accueil, cartes/pages service, résultat assistant de choix, barre mobile, tuiles), pré-rempli service/prestation
- [ ] Étapes 1→8 conformes au tableau (champs, max, requis) ; maintenance : étape 2 lieu du drone, étape 4 modèle + panne
- [ ] Boutons Annuler/Retour/Suivant/Envoyer ; croix, Échap, focus piégé, fond bloqué, plein écran mobile
- [ ] « Étape n sur N » + filet de progression ; brouillon sessionStorage ; récapitulatif avant envoi
- [ ] Case consentement obligatoire + lien « Données personnelles » ; CGU/CGV seulement si textes fournis
- [ ] Succès = référence ; erreur/hors-ligne = secours e-mail + WhatsApp comme QuoteForm
- [ ] Fenêtre « Être rappelé » (nom, téléphone, créneau matin/après-midi, service facultatif)
- [x] API : `type` (quote/callback/support/rental/purchase/training/pilot/job/notify/withdrawal), requis par type côté serveur, champs facultatifs, `clean()` conserve les retours à la ligne, service inconnu refusé, type dans l'e-mail, `GET /api/quote-requests?type=`, anciens envois OK, un test par type — vérifié : `npm run test:api` vert, 19 assertions types/filtres/multiligne
- [ ] i18n FR/EN/AR complet du wizard ; check-i18n mis à jour
- [ ] Gates Méthode verts ; commit + push + PROGRESS

## Phase 2 — `/admin`

- [ ] Page `/admin` : aucun lien sur le site, noindex, saisie ADMIN_TOKEN (sessionStorage, Bearer)
- [ ] Liste + recherche + filtres type/statut ; détail ; changement de statut via PATCH existant
- [ ] Export CSV avec neutralisation `= + - @`
- [ ] Messages clairs 401 / 429 / 503
- [ ] Gates ; commit + push + PROGRESS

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
| ProjectWizard + types API | Partiel | API faite et testée (10 types) ; composant + i18n + câblage CTA restants |
| `/admin` | Manquant → phase 2 | — |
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
