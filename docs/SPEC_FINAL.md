# FEL DRONE : finaliser le site

Tu vas terminer notre site. Exécute ce document en entier, phase après phase, sans attendre de confirmation. Commence par la section 2.

---

## 0. Réponses du propriétaire

راجع هذا الجدول قبل الإرسال. Si mon message contredit ce tableau, c'est le message qui compte.

| Clé | Réponse | معناها |
|---|---|---|
| LOCATION | oui | كراء الدرونات |
| BOUTIQUE | oui | بيع على الطلب، بلا دفع في الموقع |
| FORMATION | non | التكوين (ماشي من النشاطات المصرح بها) |
| PHOTO_VIDEO | non | خدمات التصوير والفيديو |
| INSPECTION_INDUSTRIELLE | non | أعمدة، توربينات، أنابيب، ألواح شمسية |
| CAMERA_THERMIQUE | non | كاميرا حرارية |
| CAPTEUR_MULTISPECTRAL | non | حساس فلاحي (NDVI) |
| COMPTES_CLIENTS | oui | حساب للزبون (يتفعّل كي تزيد مفاتيح Supabase) |
| WILAYAS | El Tarf | الولايات اللي تخدمو فيها |
| BUDGETS | Moins de 30 000 DA ; 30 000 à 60 000 DA ; 60 000 à 150 000 DA ; Plus de 150 000 DA ; Je ne sais pas encore | اختيارات الميزانية في الاستمارة |
| ENVELOPPE | (vide) | وصف فكرة الظرف. إذا بقى فارغ ما تتدارش |

« non » veut dire : la fonctionnalité est construite mais invisible partout (pages, menu, sitemap, formulaires). L'activer plus tard = changer une seule ligne.

## 1. Objectif

Le site doit reprendre les parcours de https://minutedrone.com/ (mêmes écrans, mêmes champs, même ordre d'étapes), avec notre identité. Ce document fait foi : ne devine rien à partir de leur site, et ne copie ni leurs textes, ni leurs images, ni leurs logos, ni leurs chiffres.

« Terminé à 90 % » veut dire :

- chaque fonctionnalité marche de bout en bout (écran, envoi, enregistrement, e-mail, suivi dans `/admin`), en FR, EN et AR, sur mobile ;
- ce qui dépend d'une information absente est construit, reste invisible, et figure dans `docs/A_REMPLIR.md` avec le fichier et le champ ;
- les 10 % restants sont à nous : clés et comptes, données réelles, textes juridiques, photos.

## 2. Avant de coder

1. **Partir de la bonne version.** La dernière version du site est le commit `901fefa` (branche `arena/01a0b0ac-app`, PR #8) : 21 commits du 23 au 25 décembre qui, le 30 décembre, n'étaient pas dans `main`. Ils ont corrigé les textes et fixé des règles.

   ```
   git fetch origin arena/01a0b0ac-app
   git merge FETCH_HEAD
   git merge-base --is-ancestor 901fefa HEAD && echo BASE_OK
   ```

   Sans `BASE_OK`, arrête-toi et dis-le : ne construis jamais sur l'ancien `main`. En cas de conflit, les textes et les règles de `901fefa` gagnent. Si ta branche contient déjà un travail antérieur (assistant de projet fait sur l'ancienne version), reporte-le sur cette base.

2. Lis `README.md`, `docs/BACKEND.md`, `docs/DEPLOYMENT-PROTOCOL.md`, `SECURITY_BASELINE.md` et `git log 59fbd8f..901fefa`.

3. Copie ce document en entier, sans le résumer, dans `docs/SPEC_FINAL.md`. Crée `docs/PROGRESS.md` avec une case à cocher par point de chaque phase. Commit et push.

4. Git : travaille sur ta branche, un commit et un push par phase, vérifiés avec `git ls-remote`. Ne pousse jamais sur `main`, pas de force-push. À la fin, ouvre une seule pull request vers `main` : c'est moi qui fusionne. Pour ce travail, cela remplace les règles de `docs/DEPLOYMENT-PROTOCOL.md` qui demandent de partir de `main` et d'y pousser. Si le push échoue, continue en local et dis-le clairement.

## 3. Règles pour toutes les phases

**Contenus**

- N'invente rien : avis, notes, logos, témoignages, chiffres, certifications, assurance, garanties, délais, prix, modèles de drones, employés, clauses juridiques.
- Pas de donnée = pas de ligne, de carte, de section ni de lien. Jamais de lien vers une page qui n'existe pas encore. Aucune mention « à compléter » ou « bientôt disponible » (`check:i18n` l'interdit). Pour un produit annoncé, écris « En précommande ».
- Jamais de pilote « certifié » ou « diplômé ».
- « Sur devis » : une fois au maximum par page. Une carte sans prix n'affiche pas de ligne de prix.
- La thermographie et l'agriculture restent retirées tant que la section 0 répond « non ».
- Pas de nouvelle photo de stock ; celles qui restent gardent « Photo d'illustration ». Aucune image militaire.

**Style**

- Simple et professionnel. Aucun emoji.
- Couleurs, typographie et composants existants (`docs/BRAND.md`, `PageHeader`, `SectionHeading`, `QuoteForm`, `Link`, `lucide-react`), coins droits, bordures fines, de l'espace.
- Pas d'effets : dégradés décoratifs, verre dépoli, particules, 3D, parallaxe, compteurs animés, confettis, texte qui se tape, carrousel automatique, pop-up à l'ouverture, bulle de chat, bibliothèque d'animation.
- Mobile d'abord (360 px), clavier, focus visible. L'accueil mobile est déjà plus long que l'objectif du dépôt : un nouveau bloc en remplace ou en compacte un autre.

**Technique**

- Tout texte visible passe par `src/i18n/types.ts` et `src/data/content.{fr,en,ar}.ts` (dans les fichiers de données : `{ fr, en, ar }`). Arabe en RTL : classes logiques (`ps-`, `me-`, `start-`), flèches retournées.
- `scripts/check-i18n.mjs` impose des nombres exacts. Quand tu changes volontairement un nombre, mets le script à jour avec un commentaire. Ne supprime jamais un contrôle.
- Routeur maison : `src/router/routes.ts`, `src/App.tsx`, `usePageMeta`, `public/sitemap.xml`.
- Les fichiers générés à la racine (`index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`) : ne les modifie pas et ne les committe pas. La CI les régénère après la fusion.
- Aucune nouvelle dépendance npm (Supabase s'utilise par son API REST avec `fetch`).
- API : garde le honeypot `website`, la limite de débit, le Content-Type JSON, la limite de taille et la réponse 503 en production sans base (jamais de faux succès). Tout nouvel endpoint ou champ s'ajoute à `scripts/dev-api.mjs` et `scripts/test-api.mjs`. La CSP reste en `Report-Only`.
- Aucun secret ni donnée personnelle dans le dépôt.

---

## Phase 0 : nettoyage et état des lieux

- **Urgent :** `public/brand-review/` et `public/partner-brand-review/` seraient publiés avec le site. Ils contiennent des maquettes de cachet (avec RC et adresse), un modèle de facture et des documents internes. Déplace-les dans `docs/identity-review/`, corrige les chemins (`scripts/identity-stamp.mjs`, `generate.py`) et supprime dans `vite.config.ts` le middleware `serve-brand-review`, qui redirige aussi `/` vers la page du cachet en développement. Vérifie que `dist/` ne les contient plus. Rappelle-moi dans le rapport qu'ils restent visibles sur GitHub (historique et branches) tant que le dépôt est public.

- `npm ci` puis les contrôles de la section « Méthode » : note le résultat de départ.

- Dans `PROGRESS.md`, un tableau Fait / Partiel / Manquant pour chaque point de ce document. Ne reconstruis pas ce qui existe (assistant de choix de service, barre d'actions mobile, bloc « Transparence », méthode, FAQ, formulaire avec secours hors ligne).

- Crée `src/data/features.ts` avec les réponses de la section 0 et leur date. `CAMERA_THERMIQUE` et `CAPTEUR_MULTISPECTRAL` pilotent `OWNER_SENSOR_INPUTS` dans `src/data/sections.ts`.

## Phase 1 : assistant de projet (le cœur du modèle)

Un seul composant `ProjectWizard`, ouvert par **tous** les boutons « Demander un devis » (en-tête, accueil, cartes et pages de service, résultat de l'assistant de choix, barre mobile, tuiles), pré-rempli avec le service ou la prestation. La page `/devis` affiche le même assistant, intégré, et reprend le service transmis par `requestQuoteRoute`. `QuoteForm` reste là où il est pour le contact.

| N° | Titre | Champs | Règles |
|---|---|---|---|
| 1 | Donnez un nom à votre projet | texte | requis, 256 max |
| 2 | Indiquez le lieu de la mission | wilaya, lieu précis | wilaya comme aujourd'hui ; lieu 512 max |
| 3 | Pour quand souhaitez-vous la mission ? | texte libre | requis, 256 max |
| 4 | Décrivez votre projet | zone de texte, compteur | 15 à 2000 caractères |
| 5 | Quel est votre budget ? | choix unique | tranches de la section 0 |
| 6 | Votre email | email | facultatif (requis avec un compte) |
| 7 | Choisissez un mot de passe | seulement avec les comptes (phase 9) | 8 caractères min |
| 8 | Vos informations | Particulier ou Entreprise, nom de l'entreprise, NIF ou RC, prénom, nom, téléphone | type, prénom, nom, téléphone requis ; entreprise requise si Entreprise (120 max) ; NIF/RC facultatif ; prénom + nom 80 max |

- Pour la maintenance : l'étape 2 demande où se trouve le drone, l'étape 4 le modèle du drone et la panne.
- Boutons « Annuler » (étape 1), « Retour », « Suivant », « Envoyer ma demande » ; croix, touche Échap, focus maintenu dans la fenêtre, fond non défilable, plein écran sur mobile.
- Nos ajouts : « Étape n sur N » avec un filet de progression, brouillon conservé (sessionStorage), récapitulatif avant envoi.
- Case obligatoire « J'accepte que mes informations soient utilisées pour traiter ma demande », avec le lien « Données personnelles ». L'acceptation des CGU et CGV n'apparaît que lorsque ces textes existent.
- Succès : référence affichée. Erreur ou hors ligne : même logique que `QuoteForm` (secours e-mail et WhatsApp, ne jamais prétendre que c'est envoyé).

**Être rappelé** : petite fenêtre avec nom, téléphone, créneau (matin, après-midi), service facultatif.

**API** : champ `type` : `quote` (par défaut, règles actuelles), `callback`, `support`, `rental`, `purchase`, `training`, `pilot`, `job`, `notify`, `withdrawal`. Champs requis propres à chaque type, validés côté serveur (nom et téléphone partout, sauf `notify` : e-mail seul). Champs facultatifs `projectName`, `prestation`, `location`, `timing`, `budget` (liste fermée), `clientType`, `taxId`. La description garde ses retours à la ligne (vérifie `clean()`). Un service inconnu reste refusé. Le type figure dans l'objet de l'e-mail ; `GET /api/quote-requests?type=` filtre. Les anciens envois continuent de marcher. Un test par type.

## Phase 2 : page d'administration (notre ajout)

Page `/admin` : aucun lien sur le site, `noindex`, saisie de l'`ADMIN_TOKEN` (gardé en sessionStorage, envoyé en `Authorization: Bearer`). Liste des demandes avec recherche et filtres (type, statut), détail, changement de statut (`new`, `in_review`, `scheduled`, `done`, `archived`, par le `PATCH` existant), export CSV (neutraliser les cellules qui commencent par `=`, `+`, `-` ou `@`). Messages clairs pour 401, 429 et 503.

## Phase 3 : accueil et menu

Sous l'ouverture de l'accueil :

1. « Que voulez-vous faire ? », des tuiles (icône, titre, une ligne) : « Faire réaliser une prestation » (assistant) ; « Louer un drone » (`/location`) ; « Acheter du matériel » (`/boutique`) ; « Faire réparer ou entretenir mon drone » (assistant, maintenance : notre touche) ; « Me former » (`/formation`). Chaque tuile suit la section 0. Dessous : téléphone et « Écrivez-nous ».
2. Barre de confiance : uniquement des faits déjà publiés, sans répéter ce qui est juste au-dessus (société à El Tarf, vols supervisés, méthode en huit étapes). Emplacements note Google et certification, invisibles tant qu'ils sont vides.
3. Deux offres : « Inspection de bâtiment » (photos, modèle 3D, plans) et « Suivi de terrain » (inspection, mesure de volumes), chacune avec « Devis express » et « Être rappelé ».
4. Logos clients, avis, bandeau d'annonce fermable : composants prêts (`src/data/site.ts`), invisibles tant qu'ils sont vides. Le bloc « Transparence » affirme aujourd'hui qu'aucun avis, logo ni prix n'est affiché : ces phrases doivent dépendre des données et se retirer quand la donnée existe.

Les tuiles existent aussi en version compacte en tête des pages Prestations, Location, Boutique et Support.

Menu : Prestations (menu déroulant : secteurs et toutes les prestations), Location, Boutique, Formation, Support, À propos, puis « Demander un devis ». Un lien n'apparaît que si sa page est active. Les autres entrées actuelles passent dans le pied de page (les ancres continuent de marcher ; garde `/#equipement` et `/#demonstration` dans les données). Pas de sélecteur de pays : le sélecteur de langue suffit.

## Phase 4 : prestations par secteur, tarifs, couverture

Pages `/prestations/[secteur]` : titre et « Commander maintenant » ; rangée d'icônes pour changer de secteur ; jusqu'à 6 prestations mises en avant ; liste complète par catégorie ; « Une question ? ». Chaque prestation ouvre l'assistant pré-rempli.

Données dans `src/data/prestations.ts` (le bandeau `sectors` de l'accueil ne change pas). Chaque prestation a un champ `requires` et ne s'affiche que si la capacité est active (T et C le sont toujours). Un secteur avec moins de 3 prestations visibles est masqué et son adresse renvoie vers `/services`.

Codes : T = topographie, C = chantier, PV = photo et vidéo, I = inspection industrielle, TH = thermique, MS = multispectral.

- **Construction et BTP** (mises en avant : suivi de chantier, mesure de surfaces et volumes, modélisation 3D, modèle numérique de terrain, vidéo de projet, bilan thermique)
  - Architecture et urbanisme : illustration 3D sur image réelle (PV), MNT/MNS (T), orthophotos (T), panoramas 360° (PV), photogrammétrie (T), reconnaissance de terrain (T), modélisation 3D (T), vidéo de projet (PV), visite virtuelle (PV)
  - Chantier : suivi de chantier (C), relevé 3D (T), mesure de surfaces et volumes (T), panoramas 360° (PV), timelapse (PV)
  - Inspection technique : toiture (C), zones difficiles d'accès (C), panneaux solaires (I), bilan thermique (TH), thermographie 3D (TH), détection de fuites (TH)
  - Dommages et assurance : constat de dommages (C), vandalisme (C), vol (C)
- **Mines et carrières** : volumes de stocks (T), modèle numérique de terrain (T), orthophotos (T), suivi d'avancement (T), inspection visuelle des fronts (C)
- **Immobilier** : plan de toiture (T), mesure de surfaces (T), inspection de toiture (C), photos aériennes (PV), vidéo du bien (PV)
- **Audiovisuel et médias** (tous PV) : mariages, événements, films d'entreprise, communication institutionnelle, tourisme
- **Agriculture et viticulture** : cartographie NDVI (MS), suivi des cultures (MS), cartographie de parcelles (T)
- **Industrie et logistique** (tous I) : pylônes, éoliennes, panneaux solaires, canalisations, logistique, inspection technique, évaluation des dommages. Pas de catégorie Défense. Les mêmes données alimentent un catalogue industrie sur `/services`, chaque élément ouvrant une fenêtre courte avec « Demander un devis ».
- « Autre » ouvre l'assistant.

**Tarifs « à partir de »** (`src/data/prices.ts`, vide) : calcul de volume ; cartographie multispectrale ; inspection de façades et balcons ; inspection de toiture (copropriété, particulier, entreprise) ; panneaux solaires ; plan de toiture ; photo et vidéo immobilières ; photo et vidéo aériennes ; réalisation vidéo ; liaison radio et vues panoramiques 360°. Une ligne ne s'affiche qu'avec un prix et une capacité active.

**`/guide`** : trois étapes (vous réservez, la mission est réalisée, les images vous sont remises), grille par type (entreprise, institutionnel, immobilier, événements, mariage, tourisme, agriculture ; seulement les types qui ont une prestation active), « Commander maintenant ».

**Couverture** : les wilayas de la section 0 (`src/data/coverage.ts`), section « Près de chez vous » et une page `/zones/[wilaya]` par wilaya, sans référence ni texte local inventé.

## Phase 5 : support

`/support` : « Je suis déjà client » (descend au formulaire) et « Je découvre vos services » (ouvre l'assistant). « Votre demande concerne » : Prestation, Location, Formation (selon la section 0).

- Prestation : changer la date de mission ; modifier un livrable ; rejoindre le réseau de pilotes ; autre.
- Location : ajouter un accessoire ou un drone ; casse ou remplacement ; modifier ma location ; autre.
- Formation : accès aux cours en ligne ; changer les dates ; être rappelé par un instructeur ; attestation manquante ; documents de financement ; aide sur une mission ; devenir instructeur ; autre.

Formulaire : nom, téléphone, e-mail, référence facultative, message (`type: support`). Lien vers la FAQ.

## Phase 6 : location (LOCATION)

Sur chaque page : « Location soumise aux autorisations prévues par la réglementation en vigueur. » La location reste présentée sous supervision opérationnelle.

- `/location` : accroche et « Choisir mon drone » ; « à partir de ... DA » seulement si un prix existe ; une offre mise en avant ; avantages présents dans les données (assurance casse, livraison, changement de modèle) ; « Les meilleures locations » (3 cartes) et « Voir tous les drones » ; « Comment ça marche » : Choisir, Réserver, Utiliser, Restituer ou changer de modèle ; témoignage ; tableau « Louer ou acheter » (coût de départ, changement de drone, polyvalence, assurance casse, cadeaux de bienvenue, moins de déchets électroniques), une ligne seulement si elle est vraie pour nous.
- `/location/drones` : cartes (nom, badge Nouveau / Très demandé / Indisponible, prix, apport, catégorie, assurance) ; « En précommande » avec « Précommander » ou « Me prévenir » (`type: notify`) ; « Autre modèle ou accessoire ? Envoyer une demande » ; grille d'accessoires.
- `/location/[id]` : fil d'Ariane ; photo ; « Votre pack » (contenu avec icônes) ; présentation ; avantages inclus ; formules (avec ou sans engagement, apport) ; « Caractéristiques » dépliables (masse, autonomie, portée, vent, caméra, photo, vidéo, détection d'obstacles) ; « Casse et remplacement » (couvert, non couvert, coût) ; accessoires en option ; FAQ (Les drones sont-ils neufs ? Pourquoi un apport ? Puis-je changer de drone ? Quel drone choisir ? Quel délai de livraison ? Puis-je acheter le drone ?), seulement les questions qui ont une réponse ; autres locations.
- Réservation : drone (ou « Conseillez-moi »), date de début, durée, accessoires, wilaya, coordonnées, case « La location s'effectue sous supervision opérationnelle », conditions de location quand elles existent (`type: rental`).
- `src/data/fleet.ts` vide ; `fleet.example.ts` chargé seulement en développement (noms marqués « Exemple »). Avec une flotte vide, `/location` présente la démarche et le formulaire de demande, sans cartes.

## Phase 7 : boutique (BOUTIQUE)

`/boutique` : catégories Drones, Accessoires, Pièces de rechange ; cartes (photo, nom, prix s'il existe, disponibilité) ; fiche produit ; « Demander ce produit » (`type: purchase`). Ni panier ni paiement en ligne. Mention « Vente soumise aux autorisations prévues par la réglementation en vigueur. » Données dans `src/data/products.ts` ; si le fichier est vide : « Dites-nous ce que vous cherchez » avec le formulaire.

## Phase 8 : réglementation et formation

`/reglementation` (toujours visible) : écris uniquement ces faits, avec un lien vers https://www.joradp.dz :

- Le Journal officiel n° 72 du 30 octobre 2025 encadre les drones.
- Un certificat de conformité et une autorisation du Centre national des systèmes d'aéronefs sans pilote à bord sont nécessaires avant d'importer, d'utiliser ou de vendre un drone.
- Les sociétés commerciales ont besoin d'un agrément renouvelable tous les deux ans.

`/formation` (FORMATION) : liste dans `src/data/training.ts`, avec en exemple commenté : Complète, Accélérée, Spécialisation technique (photogrammétrie, thermographie, cartographie multispectrale, épandage agricole, surveillance), modules Cadreur, Photogrammétrie, Thermographie. Pour chacune, seulement ce qui est rempli : heures à distance et en présentiel, places, prérequis, prix, programme PDF ; « Demander un devis », « Être rappelé ». « Les petits plus », financement, avis, logos, villes, FAQ « Infos pratiques » : seulement avec des données. Pas d'accompagnement aux autorisations sans confirmation.

Assistant formation : 1. la formation ; 2. nombre de stagiaires (1, 2, 3 ou plus) et noms facultatifs ; 3. au centre ou sur site (wilaya) ; 4. démarrage (au plus tôt, dans les prochains mois, une semaine précise) ; 5. coordonnées et consentement (`type: training`).

## Phase 9 : comptes et « Mon espace » (COMPTES_CLIENTS)

- Supabase Auth par son API REST, e-mail et mot de passe (8 caractères min). Site : `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` ; API : `SUPABASE_URL`, `SUPABASE_ANON_KEY`. Jamais de clé `service_role`. Sans ces variables : aucun « Se connecter », et les assistants marchent sans compte.
- « Se connecter » dans l'en-tête ; « Mot de passe oublié ? » et page de nouveau mot de passe ; « Vous avez déjà un compte ? » à l'étape e-mail ; étape 7 pour créer le compte ; coordonnées pré-remplies.
- `/mon-espace` : mes demandes (référence, date, type, statut : Nouvelle, En étude, Planifiée, Terminée, Archivée), mes locations, déconnexion.
- `GET /api/my-requests` vérifie le jeton auprès de Supabase (`/auth/v1/user`) et ne renvoie que les demandes de cet utilisateur. `POST /api/quote` avec un jeton valide enregistre `userId`, déduit du jeton : n'accepte jamais un `userId` venu du navigateur. Test avec Supabase simulé : un utilisateur ne voit pas les demandes d'un autre.
- Ajoute `https://*.supabase.co` à `connect-src` (`vercel.json`) et `Authorization` aux en-têtes CORS.

## Phase 10 : pied de page, autres pages, juridique

- Pied de page : colonnes Prestations, Location, Société, Informations légales. Réseaux sociaux, lien d'avis, bandeau de garantie : seulement avec des données.
- `/rejoindre` (réseau de pilotes) : nom, téléphone, wilaya, drone possédé, autorisations ou certificats, expérience (`type: pilot`).
- `/recrutement` : offres (`src/data/jobs.ts`) et candidature spontanée (`type: job`).
- `/blog` : article à la une, filtres par catégorie, cartes (image, catégorie, date, temps de lecture, résumé). Absent du menu et du sitemap tant qu'il n'y a pas d'article ; n'en invente pas.
- « Données personnelles » : page factuelle (données collectées, but, prestataires réellement utilisés : Vercel, Upstash, Resend, Supabase si activé ; comment demander la suppression ; aucun traceur), loi n° 18-07 modifiée par la loi n° 25-11. « Cookies » : ce que le navigateur mémorise réellement ; pas de bandeau sans traceur.
- CGU, CGV, conditions de location, « Renoncer au contrat » (`type: withdrawal`) : gabarits dans `src/data/legal/`, invisibles tant que le texte n'est pas fourni. Ne rédige aucune clause.

## Phase 11 : l'enveloppe

Seulement si ENVELOPPE est remplie (section 0 ou mon message). Elle ne bloque jamais l'envoi d'un formulaire. Sinon, rien.

## Phase 12 : finitions

- Reprends chaque point de `docs/SPEC_FINAL.md` : Fait, Partiel ou Manquant, avec la preuve (fichier, test).
- SEO : titre et description FR/EN/AR, canonical, sitemap, données structurées sans fausse note ; `noindex` sur `/admin` et `/mon-espace`.
- Vérifie : 360 px, arabe RTL, clavier, rechargement direct de chaque URL, chaque formulaire (succès, validation, 429, 503, hors ligne), poids du bundle avant et après.
- Mets à jour `README.md` et `docs/BACKEND.md`.

---

## Méthode

- Les phases dans l'ordre. Après chacune : `npm run typecheck && npm run brand:check && npm run test:api && npm run check:i18n && npm run build`, puis commit, push et mise à jour de `docs/PROGRESS.md`.
- Ne t'arrête pas entre les phases. Arrête-toi seulement si un secret est indispensable ou si une action est irréversible ; sinon choisis l'option la plus prudente et note-la.
- Si la session est interrompue : lis `docs/SPEC_FINAL.md` et `docs/PROGRESS.md`, puis reprends à la première case non cochée.
- Ne coche rien sans l'avoir vérifié ; ne dis jamais « terminé » sans preuve.

## Livrables

1. `docs/A_REMPLIR.md`, en arabe simple :
   - les variables à mettre dans Vercel, pas à pas : `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` (sans elles les formulaires sont refusés), `RESEND_API_KEY`, `EMAIL_FROM` (avec `onboarding@resend.dev`, les e-mails n'arrivent qu'à l'adresse du compte Resend : créer le compte avec contact.feldrone@gmail.com), `NOTIFY_TO`, `ADMIN_TOKEN` (32 caractères aléatoires au minimum), `SITE_ORIGIN` ;
   - les comptes clients : clés Supabase, SMTP personnalisé et nom de domaine (l'envoi d'e-mails par défaut de Supabase n'atteint que les membres du projet) ;
   - les données à remplir : fichier, champ, exemple ;
   - ce que le `README` attend de nous (agrément, certificat de pilote, e-mail de domaine, biographie) ;
   - les textes à faire valider par un juriste ;
   - l'hébergement : le forfait gratuit « Hobby » de Vercel est réservé à un usage non commercial.

2. Rapport final en arabe : Fait / Partiel / Manquant, résultat des commandes, branche, SHA, lien de la pull request, ce que tu n'as pas pu tester, et les écrans à vérifier sur téléphone en français et en arabe.
