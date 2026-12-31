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

- [x] Bloc « Que voulez-vous faire ? » : 5 tuiles construites selon section 0 (`src/components/IntentTiles.tsx`) — visibles aujourd'hui : « Faire réaliser une prestation » (assistant) et « Faire réparer ou entretenir mon drone » (assistant pré-rempli `Maintenance & diagnostic drone`, notre touche) ; « Louer un drone », « Acheter du matériel » et « Me former » n'apparaissent que si la capacité est à oui ET si la route existe (`isRouteLive`) — donc formation invisible (FORMATION=non), location/boutique à l'arrivée de leurs pages (phases 6 et 7). Dessous : ligne téléphonique réelle + « Écrivez-nous » (mailto)
- [x] Barre de confiance (`src/components/TrustBar.tsx`) : 4 faits déjà publiés ailleurs (société enregistrée + activités déclarées, devis avant mission, après la mission, coordonnées réelles), sans répéter l'ouverture (siège à El Tarf, vols supervisés, huit étapes) ; emplacements note Google et certification rendus seulement si `dict.site.googleRating` / `dict.site.certification` sont fournis (null aujourd'hui → aucun emplacement vide affiché)
- [x] Deux offres (`src/components/Offers.tsx`) : « Inspection de bâtiment » (Photos, Modèle 3D, Plans → assistant pré-rempli `Topographie & photogrammétrie`) et « Suivi de terrain » (Inspection, Mesure de volumes → `Suivi & inspection de chantier`) ; « Devis express » ouvre l'assistant, « Être rappelé » ouvre la fenêtre de rappel avec le même service ; aucun prix, aucun délai ; une offre dont le service n'est pas publié ne s'affiche pas
- [x] `src/data/site.ts` : dérivations `publishedAnnouncement/publishedLogos/publishedReviews/publishedRating/publishedCertification/absentProof/hasAnyProof` + `isRouteLive` + `mainNav` ; composants prêts `AnnouncementBanner` (fermable, fermeture mémorisée en session, aucun cookie), `ClientLogos`, `Reviews` — tous trois rendent `null` tant que les données sont vides ; bloc Transparence : `credentials.refuse` devenu objet à 6 clés, chaque ligne retirée dès que la donnée existe, et `lede` bascule sur `ledePartial` quand une preuve est publiée (`scripts/check-i18n.mjs` mis à jour avec commentaire, toujours 6 catégories)
- [x] Tuiles compactes : `IntentTiles variant="compact"` (rangée de puces icône + titre, sans titre de section ni ligne de téléphone) monté en tête de `/prestations`, `/prestations/[secteur]`, `/services`, `/guide`, `/support`, `/location`, `/location/drones`, `/location/[id]`, `/boutique` et `/boutique/[id]`
- [x] Menu : `mainNav()` (Prestations, Location, Boutique, Formation, Support, À propos) dérivé du routeur et de la section 0 — aujourd'hui Prestations (déroulant des pages service, pointe sur `/prestations` depuis la phase 4, déroulant : secteurs puis pages service) et À propos, puis « Demander un devis » (assistant) ; le sélecteur de langue reste, aucun sélecteur de pays ; les entrées sorties du menu (Expertise, Services, Méthode, Démonstration, Équipement, Sécurité, FAQ, Contact) restent au plan du site du pied de page, dédupliquées, toujours filtrées par `visibleNavLinks` ; `/#equipement` et `/#demonstration` conservés dans les données ; espion de défilement retiré de l'en-tête (plus aucune entrée à ancre dans le menu)
- [x] Accueil mobile : les trois nouveaux blocs sont payés par la compactage de l'index des services (`<Services compact />`) — photo, liste de puces et méthode dépliée retirées de l'accueil (elles restent sur `/services` et sur chaque page service, rien n'est supprimé du site), ligne de couverture et deux actions conservées, paddings resserrés ; l'ordre devient héros → annonce → tuiles → confiance → offres → logos → avis → services → méthode → transparence → contact
- [x] Gates ; commit + push + PROGRESS — `8812816` (site.ts + dictionnaires + transparence dérivée), `8aeb54f` (blocs accueil), `3ef146e` (menu + pied de page) ; typecheck ✓, check:i18n ✓, brand:check ✓, test:api ✓ ALL PASSED, build ✓ 637,92 kB (gzip 197,77 kB)

## Phase 4 — prestations, tarifs, couverture

- [x] `src/data/prestations.ts` : 6 secteurs (`construction-btp`, `mines-carrieres`, `immobilier`, `audiovisuel-medias`, `agriculture-viticulture`, `industrie-logistique`), 4 catégories pour le BTP, **48 prestations** avec `requires` ; `CAPABILITY_ACTIVE` (T et C toujours actifs, PV/I/TH/MS selon section 0) et `CAPABILITY_SERVICE` (apiValue canonique français) ; le bandeau `sectors` de l'accueil n'a pas bougé
- [x] `/prestations/[secteur]` (`src/pages/PrestationSectorPage.tsx`) : titre + « Commander maintenant » (en-tête et bas), rangée d'icônes pour changer de secteur (une icône par secteur connu, `aria-current="page"` sur le courant), ≤6 mises en avant (`FEATURED_LIMIT`), liste complète par catégorie (titre seulement si la donnée en a un), « Une question ? » → mailto réel ; chaque prestation ouvre l'assistant pré-rempli via `serviceOf(item)` ; `/prestations` liste secteurs + tarifs + « Près de chez vous » et porte les tuiles compactes
- [x] Secteur < 3 prestations visibles = masqué (`MIN_SECTOR_ITEMS = 3`, `visibleSectors()`) et URL → `/services` (`matchRoute` + remplacement d'adresse dans `RouteView`, comme un service retiré) — vérifié par sonde : `audiovisuel-medias`, `agriculture-viticulture` (1 visible), `industrie-logistique` → `/services` ; `construction-btp` (13, 4 mises en avant), `mines-carrieres` (5), `immobilier` (3) publiés ; slug inconnu → 404 ; `/zones/annaba` → 404
- [x] Catalogue industrie sur `/services` (`src/components/IndustryCatalogue.tsx`) : mêmes données (`industryItems()`), fenêtre courte par élément (dialogue `aria-modal`, piège à focus, Échap, clic extérieur, retour du focus) + « Demander un devis » qui passe la main à l'assistant pré-rempli ; aucune catégorie Défense ; vide aujourd'hui (capacité I inactive) donc aucun rendu
- [x] « Autre » ouvre l'assistant : dernière carte de `/prestations` et dernier bouton de la rangée d'icônes d'un secteur (`routes.prestations.other`, FR/EN/AR) — `openWizard()` sans service pré-rempli, l'étape 1 listant les services réalisables
- [x] `src/data/prices.ts` : les 10 entrées prévues (calcul de volume, cartographie multispectrale, façades et balcons, inspection de toiture avec 3 publics — copropriété, particulier, entreprise —, panneaux solaires, plan de toiture, photo et vidéo immobilières, photo et vidéo aériennes, réalisation vidéo, liaison radio et panoramas 360°), toutes `value: null` ; `publishedPrices()` exige capacité active ET montant → bandeau non rendu (sonde : 0 ligne) ; `hasPrices()` alimente la ligne « prix » du bloc Transparence, qui se retirera seule dès qu'un montant sera saisi ; devise dans le dictionnaire (`DA` / `دج`)
- [x] `/guide` (`src/pages/GuidePage.tsx`) : 3 étapes (vous réservez / la mission est réalisée / les images vous sont remises), aucun délai ni promesse ; grille par type dérivée du catalogue (`visibleGuideTypes()` → entreprise, immobilier, agriculture ; institutionnel, événements, mariage, tourisme absents tant que PV est inactif) ; « Commander maintenant » ouvre l'assistant pré-rempli avec la première prestation active du type ; `/guide` ajouté au plan du site du pied de page (`nav.links`, 10 entrées — `check-i18n` mis à jour)
- [x] `src/data/coverage.ts` (`COVERAGE` dérivé de `FEATURES.WILAYAS`, `wilayaSlug()` ASCII) ; section « Près de chez vous » sur `/prestations` ; `/zones/el-tarf` (`src/pages/ZonePage.tsx`) : nom de la wilaya, catalogue publié, canaux réels (téléphone, e-mail, `/contact`) et les autres wilayas si le propriétaire en ajoute — aucune référence locale, aucun projet ni texte de région inventé ; le lieu et la période se demandent dans l'assistant (étapes 2 et 3)
- [x] Gates ; commit + push + PROGRESS — `46adb3f` (catalogue + dictionnaires), `5476d42` (prices/coverage/devise), `41c59a2` (4 pages, catalogue industrie, menu secteurs, sitemap), `561b94c` (« Autre ») ; typecheck ✓, check:i18n ✓, brand:check ✓, test:api ✓ ALL PASSED, build ✓ 686,00 kB (gzip 208,96 kB) ; `public/sitemap.xml` resynchronisé et vérifié par sonde : 16 URL = `allPaths()`, aucune manquante, aucune en trop

## Phase 5 — support

- [x] `/support` (`src/pages/SupportPage.tsx`) : « Je suis déjà client » fait défiler jusqu'au formulaire (`scrollIntoView`), « Je découvre vos services » ouvre l'assistant ; tuiles compactes en tête de page (exigence phase 3)
- [x] « Votre demande concerne » (`src/data/support.ts`) : Prestation (toujours), Location (LOCATION = oui), Formation (FORMATION = non → invisible, ses 8 sujets restent dans les données) ; sujets par branche : prestation 4, location 4, formation 8 — vérifié par sonde : 2 branches visibles aujourd'hui ; la branche et son premier sujet sont sélectionnés d'office
- [x] Formulaire nom, téléphone, e-mail, référence facultative, message → `POST /api/quote` avec `type: "support"` ; le couple branche + sujet part dans le champ libre existant `prestation` en libellé canonique français (« Location — Casse ou remplacement »), donc aucune modification d'API ni de colonne ; mêmes règles que le serveur (validation locale identique), honeypot `website`, états succès (référence courte) / erreur / hors ligne (e-mail pré-rempli + WhatsApp + téléphone, « rien n'a été envoyé ») ; lien vers la FAQ (`/contact#faq`) ; essai en direct : POST valide → `{ok:true,id}`, sans e-mail → 400 `email requis`, lecture admin → enregistrement complet avec `prestation` et `reference`
- [x] Gates ; commit + push + PROGRESS — `14244d7` (données + dictionnaires), `649050c` (page, route, sitemap 17 URL) ; typecheck ✓, check:i18n ✓, brand:check ✓, test:api ✓ ALL PASSED, build ✓ 710,75 kB (gzip 214,58 kB) ; `/support` apparaît désormais seul dans le menu principal (`mainNav()`)

## Phase 6 — location

- [x] Mention réglementaire sur les trois pages location (`/location`, `/location/drones`, `/location/[id]`) : « Location soumise aux autorisations prévues par la réglementation en vigueur. » sous le titre, et rappelée dans l'encart latéral de `/location` ; supervision opérationnelle : phrase dédiée sous « Comment ça marche », case à cocher obligatoire du formulaire, et rappel sous le formulaire de la page modèle
- [x] `/location` (`src/pages/RentalPage.tsx`) : accroche + « Choisir mon drone » (vers `/location/drones` si la flotte existe, sinon ancre `#location-form`) ; « à partir de … DA » seulement si `lowestPrice()` renvoie un montant réel (null aujourd'hui → aucune ligne) ; offre mise en avant seulement si `FEATURED_RENTAL_ID` désigne un modèle existant ; avantages tirés de `RENTAL_ADVANTAGES` (vide → bandeau absent) ; « Les meilleures locations » (3 cartes max, `bestRentals()`) + « Voir tous les drones » ; « Comment ça marche » en 4 pas (Choisir, Réserver, Utiliser, Restituer ou changer) toujours affiché car c'est la démarche ; témoignage seulement si `RENTAL_TESTIMONIAL` est fourni ; tableau « Louer ou acheter » limité aux lignes de `COMPARISON_ROWS` (vide → tableau absent)
- [x] `/location/drones` (`src/pages/RentalDronesPage.tsx` + `src/components/DroneCard.tsx`) : cartes nom / badge (Nouveau, Très demandé, Indisponible, En précommande) / prix par jour / apport / catégorie / assurance casse (icône pleine ou barrée) — chaque valeur absente n'est pas dessinée ; bandeau « En précommande » avec « Précommander » (vers le formulaire) et « Me prévenir » (fenêtre courte, e-mail seul → `POST /api/quote` `type: "notify"` avec le libellé canonique du modèle, testé en direct : `{ok:true,id}`) ; « Autre modèle ou accessoire ? Envoyer une demande » (assistant pré-rempli `Location`) ; grille d'accessoires tirée de `RENTAL_ACCESSORIES` (vide → absente). Flotte vide : la route n'est pas publiée, `matchRoute` répond `/location`
- [x] `/location/[id]` (`src/pages/RentalDronePage.tsx`) : fil d'Ariane à trois niveaux (Accueil / Location / Drones / modèle), photo avec étiquette d'illustration, « Votre pack » (une icône par élément, aucune icône pour un identifiant inconnu), présentation, avantages inclus, formules (sans/avec engagement, prix et apport seulement si fournis), « Caractéristiques » dépliables (`aria-expanded`/`aria-controls`, 8 lignes dans l'ordre du propriétaire, une valeur absente = une ligne absente), « Casse et remplacement » (couvert / non couvert / coût), accessoires en option résolus depuis le catalogue, FAQ limitée aux questions ayant une réponse (et `FAQPage` JSON-LD seulement dans ce cas), autres locations depuis `related` ; formulaire de réservation pré-rempli avec le modèle dans la colonne latérale
- [x] Réservation (`src/components/RentalForm.tsx`) : drone (liste issue de la flotte) ou « Conseillez-moi », date de début, durée (7 valeurs canoniques), accessoires (puces, seulement si le catalogue en propose), wilaya, nom, téléphone, e-mail facultatif, précisions, case « La location s'effectue sous supervision opérationnelle » obligatoire, case conditions seulement si `RENTAL_CONDITIONS_URL` existe (null → absente) → `POST /api/quote` `type: "rental"` avec `service: "Location"`, `prestation` = libellé canonique du modèle ou `Conseillez-moi`, accessoires ajoutés en fin de message ; validation identique au serveur, honeypot `website`, états succès (référence) / erreur / hors ligne (e-mail pré-rempli + WhatsApp + téléphone) ; essais en direct : POST valide → `{ok:true,id}`, sans `startDate` → 400 `Date de début requise`, lecture admin → `rental | Conseillez-moi | 2027-01-12 1 semaine`
- [x] `src/data/fleet.ts` : `FLEET = []` et toutes les listes d'offre vides (`RENTAL_ADVANTAGES`, `COMPARISON_ROWS`, `RENTAL_ACCESSORIES`, `RENTAL_CONDITIONS_URL = null`, `RENTAL_TESTIMONIAL = null`, `FEATURED_RENTAL_ID = null`) + dérivations (`publishedFleet`, `droneById`, `fleetSlugs`, `bestRentals`, `featuredRental`, `lowestPrice`, `preorderDrones`, `accessoriesOf`, `hasFleet`) ; `fleet.example.ts` : 2 modèles nommés « (Exemple) », fusionnés seulement quand Vite signale un build de développement, et jamais comptés par `fleetSlugs()` ni `hasFleet()` (donc ni sitemap, ni ligne Transparence) ; flotte vide : `/location` affiche la démarche (mention réglementaire, 4 pas, formulaire de demande, encart contact) et un encart « Aucun modèle n'est publié pour le moment », sans carte ; vérifié par sonde : `publishedFleet()` hors Vite = 0, `hasFleet()` = false, `lowestPrice()` = null
- [x] Gates ; commit + push + PROGRESS — `7c61bee` (données flotte), `f0567cf` (dictionnaires location FR/EN/AR), `728c3ac` (3 pages + formulaire + carte + routes + sitemap) ; typecheck ✓, check:i18n ✓, brand:check ✓, test:api ✓ ALL PASSED, build ✓ 780,05 kB (gzip 228,15 kB) ; sitemap vérifié par sonde : 18 URL = `allPaths()`, `/location/drones` et `/location/[id]` volontairement absents tant que la flotte est vide

## Phase 7 — boutique

- [x] `/boutique` (`src/pages/ShopPage.tsx` + `src/components/ProductCard.tsx`) : les 3 catégories (Drones, Accessoires, Pièces de rechange) nommées dans l'encart, rendues en grille seulement si elles portent un produit (`visibleProductCategories`) ; cartes photo (étiquette d'illustration) / nom / prix seulement s'il existe / disponibilité seulement si elle est déclarée ; fiche produit `/boutique/[id]` (`src/pages/ProductPage.tsx`) : photo, prix, disponibilité, caractéristiques fournies, description, encart latéral, autres produits de la catégorie ; « Demander ce produit » (`src/components/PurchaseForm.tsx` → `POST /api/quote` `type: "purchase"`, `service: "Vente"`, `prestation` = libellé canonique du produit ou `Demande libre`) ; ni panier ni paiement en ligne (aucun bouton d'achat, phrase dédiée sous le titre) ; mention « Vente soumise aux autorisations prévues par la réglementation en vigueur. » sous le titre et dans l'encart
- [x] `src/data/products.ts` : `PRODUCT_CATEGORIES`, type `Product` (id = URL, `label` canonique français, catégorie, `price: number|null`, `availability: in_stock|on_request|unavailable|null`, image, `specs`, `featured`), `PRODUCTS = []` et dérivations (`publishedProducts`, `productsOfCategory`, `visibleProductCategories`, `productById`, `productSlugs`, `featuredProduct`, `hasProducts` → ligne Transparence) ; catalogue vide = « Dites-nous ce que vous cherchez » + explication + formulaire de demande en colonne principale, aucune carte ; `/boutique/[id]` répond `/boutique` (sonde : `/boutique/inconnu` → `/boutique`) ; essais en direct : POST `purchase` valide → `{ok:true,id}`, sans téléphone → 400 `Numéro de téléphone invalide`, lecture admin → `purchase | Vente | Demande libre`
- [x] Gates ; commit + push + PROGRESS — `477c6e6` (données + dictionnaires boutique FR/EN/AR), `4487ca9` (pages, formulaire, routes, sitemap) ; typecheck ✓, check:i18n ✓, brand:check ✓, test:api ✓ ALL PASSED, build ✓ 809,58 kB (gzip 232,60 kB) ; sitemap vérifié par sonde : 19 URL = `allPaths()`, `/boutique/[id]` volontairement absent tant que le catalogue est vide

## Phase 8 — réglementation et formation

- [x] `/reglementation` toujours visible (`src/pages/RegulationPage.tsx`) : les 3 faits dictés uniquement — JO n° 72 du 30 octobre 2025 encadre les drones ; certificat de conformité + autorisation du Centre national des systèmes d'aéronefs sans pilote à bord avant d'importer, utiliser ou vendre ; agrément des sociétés commerciales renouvelable tous les deux ans — numérotés, sans interprétation ni ajout, avec la mention « Les textes font foi » et le lien externe `https://www.joradp.dz` (Journal officiel de la République algérienne) ; la route est publiée quel que soit l'état des réponses (`matchRoute` sans condition, `allPaths()`, sitemap, lien permanent dans le pied de page → `nav.links` passe à 11 entrées, `check-i18n` ajusté) ; encart latéral : refus explicite d'accompagnement aux autorisations (`dict.training.noAuthorisationHelp`, tant que `AUTHORISATION_HELP_CONFIRMED` est faux) + « Demander un devis » + lien `/formation` seulement si la page est publiée
- [x] `/formation` invisible (FORMATION=non) mais construite : `src/data/training.ts` (`TRAININGS = []`, exemple commenté des 10 formations dictées — Complète, Accélérée, 5 spécialisations techniques (photogrammétrie, thermographie, cartographie multispectrale, épandage agricole, surveillance), 3 modules (Cadreur, Photogrammétrie, Thermographie) — chaque champ à `null` supprime sa ligne : heures à distance / en présentiel, places (`seatsValue`), prérequis, prix (`priceValue` + devise du site), programme PDF, « Les petits plus » ; `TRAINING_FUNDING`, `TRAINING_CITIES`, `TRAINING_FAQ`, `TRAINING_REVIEWS`, `TRAINING_LOGOS` vides = aucun bloc rendu ; `AUTHORISATION_HELP_CONFIRMED = false` = la phrase reste un refus) ; sonde : `/formation` → `{name:"home", path:"/"}` (adresse remplacée), absent d'`allPaths()` et du sitemap, absent du menu principal (`mainNav()` le filtre déjà) ; « Demander un devis » / « Être rappelé » en bande finale + sur chaque carte de formation
- [x] Assistant formation 5 étapes (`TrainingPage.tsx` → `POST /api/quote` `type: "training"`) : 1 la formation (récapitulatif des seuls champs remplis) → 2 nombre de stagiaires (1 / 2 / 3 / 3 ou plus) + noms facultatifs + société facultative → 3 au centre ou sur site (wilaya exigée seulement sur site) → 4 démarrage (au plus tôt / prochains mois / semaine précise + précision) → 5 coordonnées (prénom, nom, téléphone, e-mail facultatif), récapitulatif et consentement ; valeurs canoniques françaises envoyées quelle que soit la langue (`API_HEADCOUNT_FR`, `API_MODE_FR`, `API_START_FR`, libellé de la formation) ; `service` volontairement absent — « Formation » n'est pas dans la liste close `SERVICES` et le registre libelle déjà la ligne ; essais en direct (port 8796) : POST site complet → `{ok:true,id}`, POST centre sans wilaya ni société → `{ok:true,id}`, sans `training` → 400 `Formation requise.`, lecture admin → `training | Formation complète | 2 stagiaires | site | Une semaine précise — semaine du 12 janvier | El Tarf` et `training | Module Cadreur | 3 stagiaires ou plus | centre | Au plus tôt`
- [x] Gates ; commit + push + PROGRESS — `080eecd` (dictionnaires réglementation + formation FR/EN/AR), `ff21e6e` (`src/data/training.ts` + clés assistant), `5b3a815` (pages, routes, App), `3379083` (pied de page, sitemap 20 URL, redirection `/formation`, payload sans `service`) ; typecheck ✓, check:i18n ✓ (11 liens de pied de page), brand:check ✓ 17/0, test:api ✓ ALL PASSED, build ✓ 859,24 kB (gzip 243,34 kB) ; sonde : `allPaths()` 20 = sitemap 20, aucune manquante ni en trop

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
| Tuiles accueil + menu | Fait | tuiles/barre/offres/preuves sociales (`8aeb54f`) ; menu dérivé du routeur (`3ef146e`) ; tuiles compactes prêtes, à monter sur les pages des phases 4–7 |
| Prestations/secteurs, prices, guide, zones | Fait | `/prestations` + 3 secteurs publiés (3 masqués → `/services`), `/guide`, `/zones/el-tarf`, 10 entrées de prix vides, catalogue industrie prêt (`41c59a2`, `561b94c`) |
| `/support` | Fait | 2 branches visibles (Formation masquée), 8 + 4 + 4 sujets, formulaire `type: support` testé en direct, lien FAQ (`649050c`) |
| Location (flotte vide) | Fait | `/location` = démarche + formulaire de réservation (`type: rental` testé), cartes/liste/détail construits et vides, flotte d'exemple en dev seulement (`728c3ac`) |
| Boutique (catalogue vide) | Fait | `/boutique` = « Dites-nous ce que vous cherchez » + formulaire `type: purchase` testé ; fiches produits construites et vides ; ni panier ni paiement (`4487ca9`) |
| `/reglementation`, `/formation` (invisible) | Fait | `/reglementation` publié en permanence (3 faits + joradp.dz, lien pied de page, sitemap) ; `/formation` construite et vide : catalogue, assistant 5 étapes testé en direct, blocs conditionnels, `/formation` répond `/` (`3379083`) |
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
