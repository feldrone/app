/**
 * FEL DRONE — French dictionary (reference language).
 *
 * This is the source language: every string here is the V10 production copy,
 * moved out of the components and out of the old `content.ts` without a single
 * wording change. The other dictionaries (`content.en.ts`, `content.ar.ts`)
 * mirror this shape exactly.
 *
 * EDITORIAL RULES (V10, still in force):
 * - No invented prices, drone models, sensors, flight times, accuracy,
 *   payloads, certifications, partnerships, clients, testimonials, stats.
 * - A specification that has not been verified is not published at all: its
 *   value is `null`, the row disappears, a group left without rows disappears,
 *   and a section left without groups disappears together with the navigation
 *   entries pointing at it (C2 — the decision lives in `data/sections.ts`).
 *   The former marker vocabulary is gone from every string.
 * - Registry identifiers come from `data/company.ts` — never duplicated here.
 * - Amine note exactly "Étudiant en informatique."
 * - Roles use uppercase ACTIONNAIRE per spec
 */
import { company } from "./company";
import { serviceImages, heroImage, controlImage, safetyImage, type Img } from "../lib/images";
import type { Dictionary } from "../i18n/types";

const services: Dictionary["services"]["list"] = [
  {
    slug: "topographie",
    index: "01",
    title: "Topographie & photogrammétrie",
    tag: "Relevés",
    intro:
      "Relevés aériens par drone pour orthophotos géoréférencées, modèles numériques et plans.",
    points: [
      "Orthophotos géoréférencées — exemple de démonstration",
      "Modèles numériques de terrain (MNT)",
      "Plans topographiques",
    ],
    steps: [
      "Cadrage du site et définition des livrables",
      "Plan de vol et vérifications réglementaires",
      "Acquisition et contrôle qualité terrain",
      "Traitement et livraison",
    ],
    cta: { label: "Demander un devis", verb: "devis" },
    image: serviceImages.topographie,
    apiValue: "Topographie & photogrammétrie",
    priority: "primary",
  },
  {
    slug: "suivi-chantier",
    index: "02",
    title: "Suivi & inspection de chantier",
    tag: "BTP & suivi",
    intro:
      "Suivi d'avancement et inspection visuelle régulière du chantier — documentation horodatée, observations techniques, sans garantie de résultat.",
    points: [
      "Suivi photographique périodique",
      "Documentation des zones sensibles",
      "Observations sécurité et technique",
    ],
    steps: [
      "Définition du périmètre et des points d'attention",
      "Plan de vol et autorisations d'accès",
      "Acquisition photo et vidéo",
      "Rapport d'avancement",
    ],
    cta: { label: "Demander une prestation", verb: "prestation" },
    image: serviceImages.inspection,
    apiValue: "Suivi & inspection de chantier",
    priority: "primary",
  },
  {
    slug: "maintenance",
    index: "03",
    title: "Maintenance & diagnostic drone",
    tag: "Atelier",
    intro:
      "Diagnostic, réparation et étalonnage des drones et capteurs — traçabilité à chaque étape.",
    points: [
      "Diagnostic technique approfondi",
      "Réparation et remise en service",
      "Étalonnage et calibration",
    ],
    steps: [
      "Diagnostic et devis",
      "Contrôle technique",
      "Intervention en atelier",
      "Vérification finale et restitution",
    ],
    cta: { label: "Demander un devis", verb: "devis" },
    image: serviceImages.maintenance,
    apiValue: "Maintenance & diagnostic drone",
    priority: "primary",
  },
  {
    slug: "thermographie",
    index: "04",
    title: "Thermographie",
    tag: "Inspection",
    intro:
      "Inspection thermographique par drone pour relevés thermiques, adaptés au besoin et à l'accessibilité du site.",
    points: [
      "Relevés thermiques aériens — exemple de démonstration",
      "Détection d'anomalies thermiques",
      "Rapport visuel",
    ],
    steps: [
      "Cadrage de la zone et des objectifs",
      "Plan de vol et conditions d'acquisition",
      "Acquisition thermique",
      "Livraison des visuels et observations",
    ],
    cta: { label: "Demander une prestation", verb: "prestation" },
    image: serviceImages.thermographie,
    apiValue: "Thermographie",
    priority: "secondary",
  },
  {
    slug: "agriculture",
    index: "05",
    title: "Agriculture",
    tag: "Précision",
    intro:
      "Imagerie agricole par drone (NDVI, suivi de parcelles) — prestations sur étude, sans promesse de rendement.",
    points: [
      "Imagerie NDVI — exemple de démonstration",
      "Suivi de parcelles",
      "Cartes de vigueur",
    ],
    steps: [
      "Définition de la parcelle et de l'objectif",
      "Plan de vol et fenêtre d'acquisition",
      "Acquisition",
      "Livraison des cartes",
    ],
    cta: { label: "Demander une prestation", verb: "prestation" },
    image: serviceImages.agriculture,
    apiValue: "Agriculture",
    priority: "secondary",
  },
  {
    slug: "vente",
    index: "06",
    title: "Vente",
    tag: "Commerce",
    intro:
      "Drones professionnels et accessoires — sélection selon l'usage, testés avant remise.",
    points: [
      "Aéronefs professionnels",
      "Capteurs et accessoires",
      "Pièces de rechange",
    ],
    steps: [
      "Expression du besoin et du cas d'usage",
      "Sélection du matériel et configuration",
      "Tests et vérifications avant remise",
      "Livraison et prise en main",
    ],
    cta: { label: "Demander un devis", verb: "devis" },
    image: serviceImages.vente,
    apiValue: "Vente",
    priority: "secondary",
  },
  {
    slug: "location",
    index: "07",
    title: "Location",
    tag: "Flotte",
    intro:
      "Mise à disposition ponctuelle d'aéronefs entretenus, sous supervision opérationnelle stricte.",
    points: [
      "Flotte entretenue et calibrée",
      "Supervision opérationnelle",
      "Missions ponctuelles",
    ],
    steps: [
      "Définition de la mission et de la durée",
      "Disponibilité et devis",
      "Préparation du matériel et briefing",
      "Restitution et contrôle",
    ],
    cta: { label: "Louer un drone", verb: "location" },
    image: serviceImages.location,
    apiValue: "Location",
    priority: "secondary",
  },
];

const img = (i: Img) => i.alt;

export const fr: Dictionary = {
  locale: { tag: "fr", htmlLang: "fr", dir: "ltr", name: "Français", short: "FR" },

  seo: {
    title:
      "FEL DRONE — Topographie & photogrammétrie, suivi de chantier, maintenance drone | El Tarf, Algérie",
    description:
      "SARL FEL DRONE à El Tarf : topographie & photogrammétrie par drone, suivi & inspection de chantier, maintenance & diagnostic, vente et location. Devis sur étude, tarification selon la mission.",
  },

  nav: {
    aria: "Navigation principale",
    mobileAria: "Navigation mobile",
    // V12 — real routes for the journeys that deserve a URL; the home-page
    // sections keep their anchors, addressed as `/#section` so they work from
    // every route (the router scrolls the target into view after the paint).
    links: [
      { href: "/a-propos#expertise", label: "Expertise" },
      { href: "/services", label: "Services" },
      { href: "/#methode", label: "Méthode" },
      { href: "/#demonstration", label: "Démonstration" },
      { href: "/#equipement", label: "Équipement" },
      { href: "/a-propos#securite", label: "Sécurité" },
      { href: "/a-propos", label: "À propos" },
      { href: "/contact#faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/guide", label: "Guide" },
      { href: "/reglementation", label: "Réglementation" },
    ],
    /* Phase 3 — le menu principal. Une entrée n'apparaît que si sa page est
       active (`mainNav()` dans src/data/site.ts) ; les autres entrées actuelles
       (ancres de sections, FAQ, contact) restent dans le pied de page. */
    main: {
      prestations: "Prestations",
      location: "Location",
      boutique: "Boutique",
      formation: "Formation",
      support: "Support",
      about: "À propos",
    },
    cta: "Demander un devis",
    skip: "Aller au contenu principal",
    logoHome: "FEL DRONE — retour en haut de page",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    language: "Langue",
    languageAria: "Choisir la langue du site",
    servicesMenu: "Prestations par drone",
    // V13 — the persistent small-screen action dock (Devis / Appeler).
    dockAria: "Actions rapides",
  },

  hero: {
    aria: "Présentation de FEL DRONE",
    proof: "Les vols sont supervisés par un cadre de l'aviation à la retraite.",
    titleTop: "Votre terrain mesuré depuis le ciel,",
    titleBottom: "vos plans en main.",
    body: (c) =>
      `${c.legalName} à El Tarf : relevés aériens par drone, du plan de vol au livrable.`,
    ctaPrimary: "Demander un devis",
    ctaSecondary: "Découvrir nos services",
    phoneLabel: "ligne directe",
    whatsapp: "WhatsApp",
    whatsappMessage: "Bonjour FEL DRONE — demande d'informations",
    figcaption: "Méthode en huit étapes, zéro improvisation — contrôle pré-vol au sol.",
  },

  expertise: {
    eyebrow: "L'expertise",
    title: "Deux disciplines réunies : la sécurité aérienne et l'ingénierie moderne.",
    lede: "FEL DRONE réunit une discipline opérationnelle héritée des standards de l'aviation et une maîtrise fine des systèmes embarqués. Cette double culture structure notre manière de vendre, d'exploiter et de maintenir chaque drone : rien n'est laissé à l'approximation.",
    principles: [
      {
        n: "01",
        title: "Discipline aéronautique",
        text: "Chaque mission est planifiée, briefée et supervisée selon les standards d'exigence de l'aviation — la nôtre et celle de nos clients.",
      },
      {
        n: "02",
        title: "Ingénierie embarquée",
        text: "Automatisation, systèmes embarqués et outils numériques développés en interne pour fiabiliser chaque opération de bout en bout.",
      },
      {
        n: "03",
        title: "Précision de terrain",
        text: "Du diagnostic à la restitution des données, une exécution rigoureuse, quel que soit le secteur d'application.",
      },
    ],
    figcaption:
      "La station de contrôle avant chaque mission : check-list, briefing, collégialité, refus de l'improvisation.",
  },

  services: {
    eyebrow: "Nos services",
    title: "Sept pôles, trois priorités — le reste sur devis.",
    /* C6 — thermography and agriculture are withdrawn (no thermal or
       multispectral sensor: see `OWNER_SENSOR_INPUTS`), so the catalogue
       lede names only the five services that can be ordered. */
    lede: "Topographie & photogrammétrie, suivi & inspection de chantier, maintenance & diagnostic drone en priorité. Vente et location en appui.",
    priorityBadge: "Priorité",
    stepsToggle: "Comment ça fonctionne ?",
    coverageLabel: (service) => `Ce que couvre ${service}`,
    list: services,
  },

  method: {
    eyebrow: "Notre méthode",
    title: "Huit étapes, zéro improvisation",
    lede: "De l'expression du besoin à la livraison — chaque mission suit le même cadre, cadré par devis, sans zone grise.",
    aria: "Méthodologie en huit étapes",
    steps: [
      {
        n: "01",
        title: "Expression du besoin",
        desc: "Nom, société, wilaya du besoin, service demandé, précisions utiles — le contexte d'abord.",
      },
      {
        n: "02",
        title: "Étude & faisabilité",
        desc: "Vérification de la faisabilité technique et réglementaire, sans promesse.",
      },
      {
        n: "03",
        title: "Devis",
        desc: "Le prix dépend de la mission, des livrables et des contraintes d'accès.",
      },
      {
        n: "04",
        title: "Planification",
        desc: "Plan de vol, autorisations, météo, briefing — huit étapes, zéro improvisation.",
      },
      {
        n: "05",
        title: "Préparation terrain",
        desc: "Check-list matériel, calibration, sécurité — contrôle pré-vol au sol.",
      },
      {
        n: "06",
        title: "Acquisition",
        desc: "Vol opéré, supervision stricte, traçabilité des prises.",
      },
      {
        n: "07",
        title: "Traitement & contrôle",
        desc: "Traitement des données et vérifications qualité.",
      },
      {
        n: "08",
        title: "Livraison & archivage",
        desc: "Livraison des livrables convenus et archivage.",
      },
    ],
  },

  demonstration: {
    eyebrow: "Démonstration",
    title: "À quoi ressemble un livrable ?",
    badge: "Démo",
    disclaimer:
      "Exemple de démonstration — non issu d'une mission client.",
    projectsTitle: "Projets",
    projectsBadge: "Transparence",
    projectsText:
      "Premières réalisations à venir. Nous ne présentons aucun nom de client, aucun projet, aucun résultat, aucun témoignage ou statistique sans base vérifiable. Cette section sera alimentée uniquement avec des missions réelles et autorisées.",
    items: [
      {
        slug: "orthophoto",
        title: "Orthophoto",
        desc: "Exemple de démonstration — non issu d'une mission client. Orthomosaïque géoréférencée.",
        media: null,
      },
      {
        slug: "mnt",
        title: "MNT",
        desc: "Exemple de démonstration — non issu d'une mission client. Modèle numérique de terrain.",
        media: null,
      },
      {
        slug: "ndvi",
        title: "NDVI",
        desc: "Exemple de démonstration — non issu d'une mission client. Carte de vigueur végétale.",
        media: null,
      },
      {
        slug: "rapport",
        title: "Rapport",
        desc: "Exemple de démonstration — non issu d'une mission client. Rapport d'observation.",
        media: null,
      },
    ],
  },

  equipment: {
    eyebrow: "Équipement",
    groups: [
      {
        category: "Aéronefs",
        items: [
          { label: "Multirotores professionnels", value: null },
          { label: "Autonomie", value: null },
          { label: "Charge utile", value: null },
        ],
      },
      {
        category: "Capteurs",
        items: [
          { label: "RGB / Photogrammétrie", value: null },
          /* C6 — the owner answered no to `THERMAL_SENSOR` and
             `MULTISPECTRAL_SENSOR` (2026-12-30), so la thermographie and l'agriculture
             are not pending data, they are absent: the rows are deleted
             rather than left with a null value. This band is withheld
             anyway (C2) — deleting keeps it honest when it returns. */
        ],
      },
      {
        category: "Traitement",
        items: [
          { label: "Orthophoto", value: null },
          { label: "MNT / Modélisation", value: null },
          { label: "Livrables", value: null },
        ],
      },
    ],
  },

  safety: {
    eyebrow: "Sécurité & normes d'exploitation",
    title: "La sécurité aérienne n'est pas une option. C'est le socle.",
    lede: "Notre direction des opérations applique à chaque mission une rigueur égale à celle des opérations aériennes : planification, vérification, supervision. Aucun vol n'est improvisé.",
    /* C6 — `PILOT_CERTIFICATE` is empty, so the certified-pilot claim is
       gone. This band's first standard read "every mission is operated by a
       remote pilot holding a professional certification", and nothing the
       owner supplied verifies it. The row is removed rather than reworded: a
       substitute claim would be exactly what C2 forbids. The two standards
       that remain are the ones the site already shows its work on — the
       eight-step method publishes the flight plan (step 04) and the pre-flight
       check (step 05). When the certificate is supplied, put the row back with
       its exact reference and renumber — see README, "Launch blockers". */
    standards: [
      {
        n: "S.1",
        label: "Plan de vol systématique",
        detail: "Aucun vol n'est engagé sans plan formalisé et validation préalable des conditions d'opération.",
      },
      {
        n: "S.2",
        label: "Supervision aéronautique",
        detail: "La flotte est exploitée sous supervision aéronautique : protocoles, check-lists et traçabilité à chaque sortie.",
      },
    ],
    figcaption:
      "Contrôle pré-vol au sol : le geste le plus important est celui qui précède le décollage.",
  },

  leadership: {
    eyebrow: "Direction",
    title: "Leadership & expertise",
    lede: "Une gouvernance resserrée, appuyée sur une expertise aéronautique et technique directement engagée dans les opérations.",
    footnote: "Les rôles ci-dessus reflètent les fonctions exercées au sein de la société.",
    members: [
      {
        name: "Yassine Fellah",
        initials: "YF",
        role: "ACTIONNAIRE — DIRECTEUR & GÉRANT",
        note: "Responsable légal et administratif de la société.",
      },
      {
        name: "Menouar Fellah",
        initials: "MF",
        role: "ACTIONNAIRE — CONSEILLER AVIATION & OPÉRATIONS",
        note: "Cadre de l'aviation (à la retraite) — référent de la supervision des vols et de la culture sécurité.",
      },
      {
        name: "Amine Fellah",
        initials: "AF",
        role: "ACTIONNAIRE — RESPONSABLE TECHNIQUE & SYSTÈMES",
        note: "Étudiant en informatique.",
      },
    ],
  },

  faq: {
    eyebrow: "Questions fréquentes",
    title: "Les réponses, sans langue de bois.",
    lede: "Location, maintenance, inspections, devis — l'essentiel, dit simplement. Pour le reste, un appel répond mieux qu'un formulaire.",
    askCta: "Poser une question précise",
    items: [
      {
        q: "Proposez-vous des relevés topographiques par drone ?",
        a: "Oui — topographie & photogrammétrie : orthophotos géoréférencées, MNT, plans selon le besoin. Chaque demande fait l'objet d'une étude et d'un devis ; la tarification dépend de la surface, de l'accessibilité et des livrables attendus.",
      },
      {
        q: "Comment se déroule un suivi de chantier ?",
        a: "Définition du périmètre et des points d'attention, plan de vol et autorisations d'accès, acquisition photo/vidéo, puis rapport d'avancement horodaté.",
      },
      {
        q: "Le service de location est-il destiné aux particuliers ou aux entreprises ?",
        a: "La flotte est mise à disposition pour des missions ponctuelles, sous supervision opérationnelle stricte — un cadre pensé pour des usages professionnels. Décrivez votre projet : nous évaluons la faisabilité et les conditions adaptées.",
      },
      {
        q: "Combien de temps prend une opération de maintenance ?",
        a: "La durée dépend de la nature de l'intervention. Le diagnostic préalable permet de communiquer un délai avant toute intervention.",
      },
      {
        q: "Intervenez-vous dans toute l'Algérie ?",
        a: "Implantés à El Tarf, commune de Aïn El Assel. Pour les projets hors zone immédiate, indiquez la wilaya du besoin : nous étudions la logistique et répondons sur la faisabilité.",
      },
      {
        q: "Comment demander un devis ?",
        a: "Formulaire en bas de page (nom, téléphone, société, wilaya du besoin, service demandé, précisions utiles) ou appel direct. Plus le contexte est précis, plus le chiffrage est juste.",
      },
      // V13 — four additional entries, recomposed from content that is already
      // validated elsewhere (service coverage points, the eight method steps,
      // the form fields). No new capability, no delay, no permit is claimed.
      {
        q: "Quels livrables reçoit-on après une mission de topographie ?",
        a: "Les livrables convenus au devis : orthophotos géoréférencées, modèle numérique de terrain et plans selon le besoin. Le contenu exact dépend du capteur employé. La livraison s'accompagne de l'archivage des données de la mission.",
      },
      {
        q: "Quelles informations permettent un devis plus juste ?",
        a: "La zone et sa surface, le livrable attendu, l'échéance, l'accessibilité du site et les contraintes d'accès. Ce sont exactement les champs du formulaire de devis : plus le contexte est précis, plus le chiffrage l'est.",
      },
      {
        q: "Comment sont gérés les accès et les autorisations ?",
        a: "Le plan de vol est formalisé avant chaque vol, avec les vérifications réglementaires, les autorisations d'accès au site, la météo et le briefing. Aucun vol n'est engagé sans ce cadrage : la méthode en huit étapes s'applique à chaque mission.",
      },
      {
        q: "Que se passe-t-il après la livraison ?",
        a: "Les livrables convenus sont remis et les données de la mission sont archivées. Les questions portant sur les livrables remis trouvent une réponse sur demande ; aucun suivi n'est promis au-delà de ce que le devis prévoit.",
      },
    ],
  },

  sectors: [
    { label: "Topographie", value: "Orthophoto, MNT, photogrammétrie" },
    { label: "BTP & suivi", value: "Suivi de chantier, inspection" },
    { label: "Maintenance", value: "Diagnostic & étalonnage" },
    /* C6 — the NDVI line is withdrawn with agriculture: the company flies no
       multispectral sensor (`MULTISPECTRAL_SENSOR` = no). */
  ],

  /**
   * V13 — transparency band. The honest counterpart of a review wall: FEL DRONE
   * has no published reviews, no client logos and no statistics, and the
   * project rules forbid inventing them — so the band publishes what CAN be
   * checked and states plainly what is deliberately absent. No registry value
   * is duplicated here (they stay in `data/company.ts` / `legal`), and the
   * Registre de Commerce number stays out of the marketing flow: the band links
   * to the legal notice instead.
   */
  credentials: {
    eyebrow: "Transparence",
    title: "Ce que nous publions — et ce que nous refusons d'affirmer.",
    lede: "Aucun avis client, aucune note, aucun logo, aucune statistique et aucun prix ne sont affichés tant qu'ils ne reposent pas sur une base vérifiable. À la place : les faits contrôlables — identité légale, activités déclarées, coordonnées réelles, méthode publiée.",
    ledePartial: "Des références sont publiées ci-dessous ; tout le reste demeure absent tant qu'il ne repose pas sur une base vérifiable. Les faits contrôlables restent publiés : identité légale, activités déclarées, coordonnées réelles, méthode publiée.",
    factsTitle: "Faits vérifiables",
    publishTitle: "Publié, parce que vérifiable",
    publish: [
      "Identité légale et siège social — dans les mentions légales, en bas de page",
      "Activités déclarées de la société, telles qu'enregistrées",
      "Coordonnées réelles : ligne téléphonique, e-mail, WhatsApp et Plus Code du siège",
      "Méthode en huit étapes et déroulé détaillé de chaque prestation",
    ],
    refuseTitle: "Non publié, faute de base vérifiable",
    refuse: {
      reviews: "Avis clients et notes — aucune collecte publiée à ce jour",
      logos: "Logos de clients ou de partenaires — aucun accord d'utilisation",
      stats: "Statistiques, volumes, ancienneté ou taux de réussite",
      prices: "Prix affichés — la tarification dépend de la mission étudiée",
      fleet: "Caractéristiques de la flotte et des capteurs — aucun modèle, autonomie ou précision publié sans donnée vérifiée",
      certifications: "Certifications ou agréments qui n'ont pas été délivrés à la société",
    },
    afterTitle: "Après la mission",
    after: [
      "Remise des livrables convenus au devis",
      "Archivage des données de la mission",
      "Réponse aux questions portant sur les livrables remis, sur demande",
    ],
    legalCta: "Voir les mentions légales",
    note: "Cette section ne promet aucun résultat : elle décrit ce qui est publié et ce qui ne l'est pas. Une information nouvelle n'est ajoutée qu'une fois vérifiée.",
  },

  /**
   * V13 — assisted selection. Two questions, one orientation among the SEVEN
   * existing poles (mapping in `src/data/finder.ts`, never in the copy). The
   * result pre-fills the quote request with the canonical French `apiValue`, so
   * the API contract is untouched — and it is labelled indicative, because the
   * feasibility study still happens per request.
   */
  finder: {
    eyebrow: "Assistant",
    title: "Quelle prestation pour quel besoin ?",
    lede: "Deux questions, une orientation. L'assistant ne remplace pas l'étude : il indique le pôle le plus proche du besoin et pré-remplit la demande de devis.",
    aria: "Assistant de choix de prestation",
    questionNeed: "Quel est votre besoin principal ?",
    questionContext: "Qui porte ce besoin ?",
    stepLabel: (n, total) => `Question ${n} sur ${total}`,
    pickHint: "Choisir une réponse",
    needs: [
      { id: "relever", label: "Mesurer ou relever un terrain", hint: "Orthophoto, modèle numérique, plan" },
      { id: "chantier", label: "Suivre un chantier", hint: "Avancement, inspection visuelle, images datées" },
      { id: "installation", label: "Contrôler une installation", hint: "Contrastes thermiques, accès difficile" },
      { id: "atelier", label: "Entretenir ou réparer un drone", hint: "Diagnostic, intervention, étalonnage" },
      { id: "cultures", label: "Observer des parcelles agricoles", hint: "Imagerie de la végétation, suivi visuel" },
      { id: "acheter", label: "Acheter du matériel", hint: "Drone et accessoires, selon l'usage" },
      { id: "louer", label: "Louer un drone pour une mission", hint: "Mise à disposition ponctuelle, supervisée" },
    ],
    contexts: [
      { id: "company", label: "Une société" },
      { id: "institution", label: "Une administration ou une collectivité" },
      { id: "individual", label: "Un particulier" },
      { id: "undecided", label: "Je ne sais pas encore" },
    ],
    resultTitle: "Pôle recommandé",
    resultBody:
      "Orientation indicative — la faisabilité technique et réglementaire reste étudiée pour chaque demande.",
    contextNote: {
      company:
        "Pour un besoin porté par une société, indiquez la raison sociale et la wilaya : l'étude porte sur l'accès au site et sur les livrables attendus.",
      institution:
        "Pour une administration ou une collectivité, précisez le service demandeur et le cadre du besoin : le devis est établi sur étude.",
      individual:
        "Pour un particulier, la demande est étudiée de la même manière : décrivez la zone et l'usage, la réponse porte sur la faisabilité.",
      undecided:
        "Sans contexte précisé, la demande part telle quelle : les questions utiles sont posées avant tout chiffrage.",
    },
    alsoTitle: "À considérer aussi",
    resetCta: "Recommencer",
  },

  place: {
    addressLine1: company.addressLine1,
    addressLine2: company.addressLine2,
    country: "Algérie",
    city: company.city,
    placeName: "Aïn El Assel",
    seatLine: `${company.addressLine1}, ${company.addressLine2}, Algérie`,
  },

  contact: {
    eyebrow: "Contact & devis",
    title: "Parlons de votre projet.",
    lede: "Devis sur étude, selon la mission.",
    plusCode: (code) => `Plus Code ${code} — Aïn El Assel`,
    whatsappNote: "Message pré-rempli selon le service et la wilaya",
    whatsappMessage: (service, wilaya) =>
      `Bonjour FEL DRONE — ${service ? `demande ${service}` : "demande d'informations"} — ${wilaya ? `wilaya ${wilaya}` : ""}`,
    mapTitle: `Localisation FEL DRONE — Q9JM+542, Aïn El Assel, Wilaya d'El Tarf, Algérie`,
    form: {
      name: "Nom",
      namePlaceholder: "Prénom et nom",
      phone: "Téléphone",
      phonePlaceholder: "+213 …",
      phoneHint: "Indicatif +213.",
      company: "Société",
      companyPlaceholder: "Société (facultatif)",
      wilaya: "Wilaya du besoin",
      wilayaPlaceholder: "Ex. El Tarf, Annaba…",
      email: "Email (facultatif)",
      emailPlaceholder: "vous@exemple.dz",
      service: "Service demandé",
      servicePlaceholder: "Choisir un service…",
      message: "Précisions utiles",
      messagePlaceholder:
        "Lieu précis, période souhaitée, surface, livrables attendus — ce qui permet de chiffrer juste.",
      honeypot: "Ne pas remplir",
      required: "Champs",
      submit: "Envoyer ma demande",
      submitting: "Envoi en cours…",
      footnote:
        "requis. Votre demande est enregistrée et sert uniquement à vous répondre.",
      options: [
        { value: "Topographie & photogrammétrie", label: "Topographie & photogrammétrie" },
        { value: "Suivi & inspection de chantier", label: "Suivi & inspection de chantier" },
        { value: "Maintenance & diagnostic drone", label: "Maintenance & diagnostic drone" },
        { value: "Thermographie", label: "Thermographie" },
        { value: "Agriculture", label: "Agriculture" },
        { value: "Vente", label: "Vente" },
        { value: "Location", label: "Location" },
        { value: "Autre", label: "Autre" },
      ],
      // V13 — the wilaya field is the one a mobile visitor abandons most often.
      // Quick-fill only: the field stays free text, the payload is unchanged,
      // and `value` keeps the canonical Latin spelling in every language (same
      // principle as `apiValue`) so the request register stays easy to triage.
      // The list is geography, not a coverage promise — the note says so.
      wilayaQuick: {
        label: "Remplissage rapide",
        note: "Sélection facultative — la faisabilité est étudiée pour chaque demande, quelle que soit la wilaya indiquée.",
        suggestions: [
          { label: "El Tarf", value: "El Tarf" },
          { label: "Annaba", value: "Annaba" },
          { label: "Guelma", value: "Guelma" },
          { label: "Souk Ahras", value: "Souk Ahras" },
          { label: "Skikda", value: "Skikda" },
          { label: "Constantine", value: "Constantine" },
          { label: "Sétif", value: "Sétif" },
          { label: "Alger", value: "Alger" },
        ],
      },
      reassure:
        "Réponse par téléphone ou par e-mail — la demande sert uniquement à vous répondre.",
      errors: {
        nameRequired: "Merci d'indiquer votre nom.",
        nameLength: "Entre 2 et 80 caractères.",
        phoneRequired: "Un numéro nous permet de vous rappeler.",
        phoneInvalid: "Numéro invalide — ex. +213 6 61 61 33 99.",
        emailInvalid: "Format d'email invalide.",
        companyLength: "120 caractères maximum.",
        wilayaRequired: "Indiquez la wilaya du besoin.",
        wilayaLength: "Entre 2 et 80 caractères.",
        serviceRequired: "Sélectionnez un service.",
        messageRequired: "Précisez votre besoin — quelques détails utiles.",
        messageShort: "Quelques mots de plus (15 caractères minimum).",
        messageLong: "3 000 caractères maximum.",
        rateLimited: "Trop d'envois récents — réessayez dans une minute.",
      },
      mailto: {
        subject: (service, name) => `Demande ${service || "d'informations"} — ${name || "(site FEL DRONE)"}`,
        fallbackService: "d'informations",
        fallbackName: "(site FEL DRONE)",
        name: "Nom",
        phone: "Téléphone",
        company: "Société",
        wilaya: "Wilaya du besoin",
        email: "Email",
        service: "Service demandé",
        message: "Précisions utiles",
      },
      success: {
        title: "Demande enregistrée",
        reference: "réf.",
        body: "Votre demande est enregistrée. Nous vous répondons par téléphone ou par e-mail. Besoin urgent ? Appelez le",
        again: "Envoyer une autre demande",
      },
      errorSend: "L'envoi a échoué — serveur non confirmé. Réessayez ou appelez",
      offlineTitle: "Formulaire momentanément indisponible — rien n'a été envoyé.",
      offlineBody: (phone) => `Votre message est prêt : envoyez-le par email pré-rempli ou appelez le ${phone}.`,
      offlineEmail: "Envoyer par email",
      retry: "Réessayer",
    },
  },

  legal: {
    heading: "Mentions légales",
    denomination: "Dénomination",
    legalForm: "Forme juridique",
    legalFormValue: "Société à Responsabilité Limitée (SARL)",
    rc: "Registre de commerce",
    rcPrefix: "N°",
    seat: "Siège social",
    gerant: "Gérant",
    contact: "Contact",
    activities: "Activités déclarées",
    activitiesJoin: "et",
    activitiesList: [
      "Commerce de gros et de détail en drones et accessoires",
      "Location d'aéronefs télépilotés",
      "Maintenance, diagnostic et calibration",
      /* C6 — les deux services retirés de l'offre (thermographie, agriculture)
         restent dans les activités déclarées : cette liste reproduit ce que la
         société a déclaré au registre de commerce, pas ce qu'elle propose
         aujourd'hui. La retirer ici serait inventer un fait juridique. */
      "Prestations de services par drone — topographie & photogrammétrie, suivi & inspection de chantier, thermographie, agriculture",
    ],

    /* Phase 10 — les documents juridiques. Aucun texte n'a été fourni : les
       quatre restent invisibles (ni route, ni lien, ni sitemap). Aucune clause
       n'est rédigée ici. */
    documents: {
      terms: { title: "Conditions générales d'utilisation", lede: "Le texte n'a pas encore été fourni." },
      sale: { title: "Conditions générales de vente", lede: "Le texte n'a pas encore été fourni." },
      rental: { title: "Conditions de location", lede: "Le texte n'a pas encore été fourni." },
      withdrawal: { title: "Renoncer au contrat", lede: "Le formulaire n'est pas encore publié." },
    },
    updatedLabel: (date) => `Version du ${date}`,
    pdfLabel: "Télécharger le document (PDF)",
    notSupplied: "Ce document n'est pas publié : son texte n'a pas été fourni.",
    cookies: {
      title: "Ce que votre navigateur mémorise",
      lede: "Un inventaire, vérifiable dans le code : chaque ligne correspond à une clé réellement écrite par le site.",
      storageTitle: "Clés enregistrées",
      storage: {
        locale: "La langue choisie (français, anglais ou arabe), pour ne pas la redemander à chaque visite.",
        session: "Votre session de compte (jeton d'accès), seulement si les comptes clients sont activés.",
        wizardDraft: "Le brouillon de l'assistant de devis, pour ne pas perdre une réponse en cours de saisie. Le mot de passe n'y est jamais écrit.",
        announcement: "Le fait d'avoir fermé le bandeau d'annonce, pour qu'il ne revienne pas pendant la visite.",
        pendingService: "La prestation pré-sélectionnée entre le clic et l'ouverture du formulaire.",
        redirect: "L'adresse à retrouver après un remplacement d'URL (prestation ou page retirée).",
        adminToken: "Le jeton du registre privé, sur /admin uniquement, le temps de la session.",
      },
      scopes: {
        localStorage: "conservé d'une visite à l'autre",
        sessionStorage: "effacé à la fermeture de l'onglet",
      },
      columns: { key: "Clé", scope: "Portée", purpose: "À quoi elle sert" },
      thirdPartyTitle: "Tiers sollicités par le navigateur",
      thirdParties: {
        images: "Les photographies d'illustration sont servies par ce CDN. Aucune valeur de formulaire ne lui est transmise.",
        fonts: "Les deux polices du site sont servies par ces hôtes. Aucune donnée de formulaire ne leur est transmise.",
      },
      noCookie: "Le site ne dépose aucun cookie : il n'y a donc aucun bandeau de consentement, et aucun n'est affiché.",
      noTracker: "Aucun outil de mesure d'audience, aucune régie publicitaire et aucun widget de réseau social n'est chargé.",
      howToTitle: "Reprendre la main",
      howTo: "Ces clés se suppriment depuis les réglages du navigateur (données de site). Supprimer la clé de langue réinitialise le choix de la langue ; supprimer la clé de session déconnecte le compte.",
    },
    withdrawal: {
      title: "Renoncer au contrat",
      lede: "Indiquez la référence de la demande concernée : nous la traitons et vous confirmons la renonciation.",
      referenceLabel: "Référence de la demande",
      referencePlaceholder: "Ex. 4A9F1C22",
      messageLabel: "Précision (facultatif)",
      submit: "Envoyer la renonciation",
      submitting: "Envoi en cours…",
      sentTitle: "Renonciation transmise",
      sentBody: "Nous traitons la demande et revenons vers vous à l'adresse laissée.",
      sentReference: (reference) => `Référence : ${reference}`,
      errors: {
        reference: "Indiquez la référence de la demande.",
        message: "Le message n'a pas pu être lu.",
        send: "L'envoi n'a pas abouti. Réessayez ou écrivez à contact.feldrone@gmail.com.",
        rateLimited: "Trop d'envois récents — réessayez dans une minute.",
      },
    },
  },

  footer: {
    tagline:
      "Vente, location, maintenance et prestations de services par drone. Rigueur aéronautique, précision technologique.",
    sitemap: "Plan du site",
    legalLink: "Mentions légales",
    contactTitle: "Coordonnées",
    rights: "Tous droits réservés.",
    backToTop: "Haut de page",
    columns: { prestations: "Prestations", location: "Location", company: "Société", legal: "Informations légales" },
    socialTitle: "Réseaux",
    reviewLinkLabel: "Voir les avis",
    /* Aucune phrase de garantie n'a été fournie : pas de bandeau. Une promesse
       que la société n'a pas écrite ne s'affiche pas. */
    guarantee: null,
    legalLinks: { data: "Données personnelles", cookies: "Cookies et stockage" },
  },

  /**
   * V12 — page copy for the real routes. Wording stays inside what V11 already
   * established: no client, no figure, no certification, no coverage claim.
   * Pricing stays honest ("sur devis", "selon la mission"); an unknown
   * specific is simply not published (C2).
   */
  routes: {
    common: {
      home: "Accueil",
      services: "Services",
      detailCta: "Voir la prestation",
      quoteCta: "Demander un devis",
      contactCta: "Nous contacter",
      phoneCta: "Appeler",
      breadcrumb: "Fil d'Ariane",
      coverageTitle: "Ce que couvre cette prestation",
      stepsTitle: "Déroulé d'une mission",
      ctaTitle: "Parlons de votre besoin",
      ctaBody:
        "Décrivez la zone, le livrable attendu et l'échéance : nous répondons avec une proposition d'intervention. Devis sur étude, tarification selon la mission.",
      relatedTitle: "Autres prestations",
      backHome: "Retour à l'accueil",
      // V13 — service detail page: at-a-glance sheet, recomposed from content
      // that is already validated (tag, priority, coverage points, steps).
      sheetTitle: "Fiche de la prestation",
      sheetPole: "Pôle",
      sheetPriority: "Priorité",
      sheetCoverage: "Points couverts",
      sheetSteps: "Étapes du déroulé",
      faqCta: "Voir les questions fréquentes",
    },

    services: {
      meta: {
        title: "Services par drone — topographie, inspection, maintenance",
        description:
          "Prestations par drone de FEL DRONE : topographie & photogrammétrie, suivi & inspection de chantier, maintenance & diagnostic, vente et location. Devis sur étude.",
      },
      eyebrow: "Prestations",
      title: "Nos prestations par drone",
      lede:
        "Sept pôles, dont trois prioritaires — topographie & photogrammétrie, suivi & inspection de chantier, maintenance & diagnostic. Chaque prestation suit la même méthode : cadrage, plan de vol, acquisition contrôlée, traitement et livraison.",
      note: "Devis sur étude — tarification selon la mission, la surface et le livrable attendu.",
    },

    service: {
      topographie: {
        label: "Topographie & photogrammétrie",
        meta: {
          title: "Topographie & photogrammétrie par drone — El Tarf",
          description:
            "Relevés aériens par drone : orthophotos géoréférencées, modèles numériques de terrain et plans topographiques. Devis sur étude selon le livrable attendu.",
        },
        eyebrow: "Relevés aériens",
        lede:
          "Le pôle prioritaire de FEL DRONE : transformer une zone en données exploitables — orthophoto, modèle numérique, plan — avec un cadrage clair des livrables avant le vol.",
      },
      inspection: {
        label: "Suivi & inspection de chantier",
        meta: {
          title: "Suivi & inspection de chantier par drone — El Tarf",
          description:
            "Inspection et suivi de chantier par drone : documentation visuelle, suivi de l'avancement et relevés périodiques d'une zone d'intervention. Devis sur étude.",
        },
        eyebrow: "Suivi de chantier",
        lede:
          "Documenter un chantier et son avancement, sans échafaudage ni nacelle : survols programmés, images datées et comparaison entre deux passages.",
      },
      thermographie: {
        label: "Thermographie",
        meta: {
          title: "Thermographie par drone — inspection thermique | FEL DRONE",
          description:
            "Inspection thermique par drone : mise en évidence de contrastes de température sur bâtiments et installations, dans le cadre d'un diagnostic. Devis sur étude.",
        },
        eyebrow: "Inspection thermique",
        lede:
          "Une caméra thermique portée par drone pour révéler des contrastes de température là où l'accès est difficile — l'interprétation reste un travail de diagnostic, encadré au cas par cas.",
      },
      agriculture: {
        label: "Agriculture",
        meta: {
          title: "Agriculture — observation aérienne par drone | FEL DRONE",
          description:
            "Observation aérienne de parcelles par drone : imagerie de la végétation et suivi de l'état des cultures. Devis sur étude selon la parcelle et le besoin.",
        },
        eyebrow: "Observation aérienne",
        lede:
          "Survoler une parcelle et rapporter une image exploitable de son état — observation, suivi visuel et imagerie de la végétation, sans promesse de rendement.",
      },
      maintenance: {
        label: "Maintenance & diagnostic",
        meta: {
          title: "Maintenance & diagnostic drone — atelier FEL DRONE",
          description:
            "Maintenance et diagnostic de drones : entretien, contrôle et intervention technique en atelier, pour particuliers et professionnels. Devis sur étude.",
        },
        eyebrow: "Atelier",
        lede:
          "Le pôle qui fait tenir l'activité : entretien, diagnostic et intervention technique sur drone, avec la même rigueur de vérification que sur un vol.",
      },
      "vente-location": {
        label: "Vente & location",
        meta: {
          title: "Vente & location de drones — FEL DRONE El Tarf",
          description:
            "Vente de drones et d'accessoires, location d'aéronefs télépilotés et prestations associées à El Tarf. Devis sur étude, selon le besoin.",
        },
        eyebrow: "Vente & location",
        lede:
          "Deux pôles commerciaux regroupés sur une même page : vente de drones et d'accessoires, location d'aéronefs télépilotés. Pas de catalogue, pas de prix affiché — le besoin se discute.",
      },
    },

    devis: {
      meta: {
        title: "Demander un devis — prestation par drone",
        description:
          "Demande de devis FEL DRONE : décrivez la zone, le livrable et l'échéance. Formulaire sécurisé, réponse par téléphone ou e-mail, devis sur étude.",
      },
      eyebrow: "Devis",
      title: "Demander un devis",
      lede:
        "Un formulaire, un seul. Renseignez la zone, la prestation et votre besoin : la demande part vers notre registre, nous revenons vers vous avec une proposition d'intervention.",
      processTitle: "Ce qui se passe ensuite",
      process: [
        { title: "Votre demande est enregistrée", body: "Le formulaire écrit la demande dans notre registre et vous renvoie une référence." },
        { title: "Nous étudions la mission", body: "Cadrage de la zone, livrable attendu, contraintes d'accès et de vol." },
        { title: "Nous revenons vers vous", body: "Réponse par téléphone ou e-mail, puis devis sur étude — tarification selon la mission." },
      ],
      asideTitle: "Besoin d'une réponse rapide ?",
      asideBody:
        "Le téléphone reste le moyen le plus direct de cadrer une mission, surtout quand la zone ou l'échéance demandent une précision immédiate.",
      asideNote:
        "Si le formulaire n'est pas disponible, il l'affiche aussitôt et vous propose l'e-mail, WhatsApp et le téléphone : aucune demande n'est perdue.",
      backToServices: "Revoir les prestations",
    },

    contact: {
      meta: {
        title: "Contact — SARL FEL DRONE, Aïn El Assel (El Tarf)",
        description:
          "Contacter FEL DRONE : téléphone, e-mail et WhatsApp. Siège à Cité 150 Logements B, Aïn El Assel, El Tarf, Algérie. Demande de devis en ligne.",
      },
      eyebrow: "Contact",
      title: "Nous contacter",
      lede:
        "Une question, une zone à survoler, un drone à remettre en état : les coordonnées ci-dessous sont celles de la société. Pour une mission chiffrée, le formulaire de devis va plus vite.",
      channelsTitle: "Coordonnées",
      quoteTitle: "Demande de devis",
      quoteBody:
        "Le formulaire enregistre la demande dans notre registre et vous renvoie une référence. Aucun engagement à ce stade : nous étudions la mission avant de chiffrer.",
      formTitle: "Formulaire de devis",
    },

    about: {
      meta: {
        title: "À propos — SARL FEL DRONE, El Tarf",
        description:
          "SARL FEL DRONE : société algérienne spécialisée dans les prestations par drone — topographie, inspection de chantier, maintenance et diagnostic. Direction et informations légales.",
      },
      eyebrow: "À propos",
      title: "La société FEL DRONE",
      lede:
        "Une société à responsabilité limitée basée à Aïn El Assel, dans la wilaya d'El Tarf, organisée autour de trois pôles : prestations par drone, atelier et commerce d'aéronefs télépilotés.",
      companyTitle: "Ce que nous faisons",
      companyBody:
        "FEL DRONE conduit des relevés et des inspections par drone, entretient et diagnostique des aéronefs télépilotés, et fournit drones et accessoires à la vente comme à la location. Chaque mission suit la même méthode en huit étapes : cadrage, plan de vol, vérifications, acquisition, traitement, contrôle, livraison, retour d'expérience.",
      factsTitle: "Informations légales",
      ctaTitle: "Travailler avec nous",
      ctaBody:
        "Décrivez votre zone ou votre besoin : nous répondons avec une proposition d'intervention, puis un devis sur étude.",
    },

    prestations: {
      meta: { title: "Prestations par secteur — FEL DRONE", description: "Les prestations par drone classées par secteur, de la demande aux livrables." },
      eyebrow: "Prestations",
      title: "Prestations par secteur",
      lede: "Choisissez votre secteur : chaque prestation ouvre une demande pré-remplie.",
      sectorsTitle: "Secteurs",
      pricesTitle: "Tarifs",
      pricesFrom: "À partir de",
      currency: "DA",
      coverageTitle: "Près de chez vous",
      coverageLede: "Les wilayas dans lesquelles la société intervient.",
      coverageLink: "Voir la couverture",
      other: "Autre",
    },
    prestation: {
      metaDescription: (sector) => `Prestations par drone pour ${sector} : livrables et demande de devis.`,
      order: "Commander maintenant",
      featuredTitle: "Mises en avant",
      allTitle: "Toutes les prestations",
      sectorsAria: "Changer de secteur",
      backToAll: "Toutes les prestations",
      questionTitle: "Une question ?",
      questionCta: "Écrivez-nous",
    },
    guide: {
      meta: { title: "Comment ça marche — FEL DRONE", description: "Trois étapes, de la réservation à la remise des images, et les types de mission." },
      eyebrow: "Guide",
      title: "Comment ça marche",
      lede: "Trois étapes, de votre réservation à la remise des images.",
      stepsTitle: "Les trois étapes",
      steps: [
        { title: "Vous réservez", body: "Vous décrivez la mission et vous indiquez la période souhaitée." },
        { title: "La mission est réalisée", body: "Le vol est préparé puis réalisé selon la méthode publiée." },
        { title: "Les images vous sont remises", body: "Les livrables convenus au devis vous sont remis." },
      ],
      gridTitle: "Par type de mission",
      types: {
        entreprise: "Entreprise",
        institutionnel: "Institutionnel",
        immobilier: "Immobilier",
        evenements: "Événements",
        mariage: "Mariage",
        tourisme: "Tourisme",
        agriculture: "Agriculture",
      },
      order: "Commander maintenant",
    },
    zone: {
      metaDescription: (wilaya) => `Intervention par drone dans la wilaya de ${wilaya}.`,
      titleFor: (wilaya) => `Drone dans la wilaya de ${wilaya}`,
      ledeFor: (wilaya) => `Prestations par drone dans la wilaya de ${wilaya} : la demande précise le lieu et la période.`,
      servicesTitle: "Prestations disponibles",
      questionTitle: "Une question ?",
      questionCta: "Écrivez-nous",
      backToCoverage: "Toutes les wilayas",
    },
    regulation: {
      meta: {
        title: "Réglementation drone en Algérie — FEL DRONE",
        description: "Le cadre applicable aux drones : Journal officiel n° 72 du 30 octobre 2025, certificat de conformité, autorisation et agrément.",
      },
      eyebrow: "Réglementation",
      title: "Le cadre applicable aux drones.",
      lede: "Trois faits, tels que publiés. Rien d'autre n'est affirmé sur cette page.",
    },
    training: {
      meta: { title: "Formation drone — FEL DRONE", description: "Formations au pilotage et aux applications du drone." },
      eyebrow: "Formation",
      title: "Se former au drone.",
      lede: "Chaque formation indique seulement ce qui est établi.",
    },
    data: {
      eyebrow: "Société",
      meta: { title: "Données personnelles — FEL DRONE", description: "Quelles données nous collectons réellement, pourquoi, et comment demander leur suppression. Aucun traceur." },
      title: "Données personnelles",
      lede: "Cette page décrit uniquement ce que le site collecte réellement.",
      collectedTitle: "Données collectées",
      collected: [
        "Nom, téléphone et, si vous les indiquez, e-mail et société : transmis par les formulaires de demande.",
        "Wilaya et lieu de la mission, service ou type de demande, description du projet, tranche de budget choisie.",
        "Une référence de demande et une date, générées par le serveur à l'enregistrement.",
      ],
      purposeTitle: "But",
      purpose: "Répondre à votre demande, la suivre et vous recontacter si vous le demandez. Aucune autre utilisation.",
      providersTitle: "Prestataires",
      providers: [
        "Vercel — hébergement du site et des fonctions d'API.",
        "Upstash (Redis) — stockage des demandes, lorsque les clés sont configurées.",
        "Resend — envoi des e-mails de notification, lorsque les clés sont configurées.",
        "Supabase — comptes clients, seulement si les clés sont activées.",
      ],
      deletionTitle: "Suppression",
      deletion: "Écrivez à contact.feldrone@gmail.com avec la référence de votre demande : nous supprimons l'enregistrement.",
      storageTitle: "Ce que garde votre navigateur",
      lawTitle: "Loi applicable",
      law: "Loi n° 18-07 relative à la protection des personnes physiques dans le traitement des données à caractère personnel, modifiée par la loi n° 25-11.",
    },
    admin: {
      meta: { title: "Suivi des demandes — FEL DRONE", description: "Registre privé des demandes reçues par le site. Accès par jeton, page non indexée." },
      title: "Suivi des demandes",
      lede: "Registre privé des demandes transmises par le site. Cette page n'est liée nulle part et n'est indexée par aucun moteur de recherche.",
      tokenLabel: "Jeton d'administration",
      tokenHint: "Valeur de ADMIN_TOKEN dans le projet Vercel. Le jeton reste dans cet onglet (stockage de session) et n'est envoyé qu'à /api/quote-requests.",
      tokenPlaceholder: "ADMIN_TOKEN",
      connect: "Ouvrir le registre",
      disconnect: "Quitter",
      loading: "Chargement du registre…",
      retry: "Réessayer",
      unauthorized: "Jeton refusé. Vérifiez ADMIN_TOKEN (32 caractères minimum).",
      rateLimited: "Trop de tentatives d'authentification. Réessayez dans 15 minutes.",
      unavailable: "Registre momentanément indisponible : le stockage ne répond pas. Rien n'est affiché.",
      networkError: "Le serveur n'a pas répondu. Vérifiez la connexion, ou l'API locale en développement.",
      count: (n) => `${n} demande${n > 1 ? "s" : ""}`,
      empty: "Aucune demande ne correspond à ces filtres.",
      searchLabel: "Recherche",
      searchPlaceholder: "Nom, téléphone, référence, service…",
      filterType: "Type",
      filterStatus: "Statut",
      allTypes: "Tous les types",
      allStatuses: "Tous les statuts",
      types: {
        quote: "Devis", callback: "Rappel", support: "Support", rental: "Location", purchase: "Achat",
        training: "Formation", pilot: "Candidature pilote", job: "Candidature", notify: "Me prévenir", withdrawal: "Rétractation",
      },
      statuses: { new: "Nouvelle", in_review: "En traitement", scheduled: "Planifiée", done: "Terminée", archived: "Archivée" },
      exportCsv: "Exporter en CSV",
      exportNote: "Les cellules commençant par =, +, - ou @ sont neutralisées : aucune formule ne s'exécute à l'ouverture du fichier.",
      columns: { date: "Date", type: "Type", contact: "Contact", need: "Demande", status: "Statut" },
      detailTitle: "Détail de la demande",
      close: "Fermer",
      open: "Ouvrir",
      statusLabel: "Changer le statut",
      statusSaved: "Statut enregistré.",
      statusError: "Le statut n'a pas pu être enregistré.",
      fields: {
        id: "Référence", createdAt: "Reçue le", updatedAt: "Modifiée le", type: "Type", status: "Statut",
        name: "Nom", phone: "Téléphone", email: "E-mail", company: "Société", wilaya: "Wilaya",
        service: "Service", message: "Message", projectName: "Nom du projet", prestation: "Prestation", location: "Lieu",
        timing: "Période", budget: "Budget", clientType: "Profil", taxId: "NIF / RC", slot: "Créneau de rappel",
        startDate: "Date de début", duration: "Durée", training: "Formation", headcount: "Effectif", trainingMode: "Lieu de formation",
        trainingStart: "Début de formation", reference: "Demande concernée",
      },
    },
    login: {
      meta: {
        title: "Se connecter — FEL DRONE",
        description: "Connexion à votre espace client : vos demandes, leur référence, leur type et leur statut.",
      },
      eyebrow: "Compte",
      title: "Se connecter.",
      lede: "Retrouvez vos demandes et vos locations, avec leur référence et leur statut.",
    },
    forgot: {
      meta: {
        title: "Mot de passe oublié — FEL DRONE",
        description: "Recevez un lien de réinitialisation pour votre compte client.",
      },
      eyebrow: "Compte",
      title: "Mot de passe oublié.",
      lede: "Un lien de réinitialisation est envoyé à l'adresse du compte.",
    },
    reset: {
      meta: {
        title: "Nouveau mot de passe — FEL DRONE",
        description: "Choisissez un nouveau mot de passe pour votre compte client.",
      },
      eyebrow: "Compte",
      title: "Nouveau mot de passe.",
      lede: "Huit caractères minimum, comme à la création du compte.",
    },
    account: {
      meta: {
        title: "Mon espace — FEL DRONE",
        description: "Vos demandes et vos locations : référence, date, type et statut.",
      },
      eyebrow: "Mon espace",
      title: "Mon espace.",
      lede: "Vos demandes et vos locations, telles qu'elles sont enregistrées.",
    },

    join: {
      meta: {
        title: "Rejoindre le réseau de pilotes — FEL DRONE",
        description: "Pilotes de drone : laissez votre profil (drone, autorisations, expérience, wilaya). Aucune mission n'est promise.",
      },
      eyebrow: "Réseau de pilotes",
      title: "Rejoindre le réseau.",
      lede: "Un profil, pas une promesse : nous revenons vers vous quand une mission correspond.",
    },
    jobs: {
      meta: {
        title: "Recrutement — FEL DRONE",
        description: "Offres ouvertes et candidature spontanée. Aucune offre n'est publiée tant qu'aucune n'existe.",
      },
      eyebrow: "Recrutement",
      title: "Travailler chez FEL DRONE.",
      lede: "Les offres ouvertes, et la candidature spontanée quand il n'y en a pas.",
    },
    blog: {
      meta: {
        title: "Blog — FEL DRONE",
        description: "Articles techniques, réglementaires et retours de chantier.",
      },
      eyebrow: "Blog",
      title: "Le blog.",
      lede: "Des articles écrits et traduits — aucun n'est inventé.",
    },
    post: {
      meta: { title: "Article — FEL DRONE", description: "Un article du blog FEL DRONE." },
      eyebrow: "Article",
      title: "Article.",
      lede: "Le texte de l'article, tel qu'écrit.",
    },
    cookies: {
      meta: {
        title: "Cookies et stockage — FEL DRONE",
        description: "Ce que le navigateur mémorise réellement : les clés utilisées, leur portée, et l'absence de cookie et de traceur.",
      },
      eyebrow: "Cookies",
      title: "Cookies et stockage.",
      lede: "Aucun cookie, aucun traceur : voici ce que le navigateur garde, clé par clé.",
    },
    legal: {
      meta: {
        title: "Document juridique — FEL DRONE",
        description: "Un document juridique de la société, publié tel que fourni.",
      },
      eyebrow: "Informations légales",
      title: "Document.",
      lede: "Le texte fourni par la société, sans clause ajoutée.",
    },

    notFound: {
      meta: {
        title: "Page introuvable",
        description: "Cette adresse ne correspond à aucune page du site FEL DRONE.",
      },
      code: "Erreur 404",
      title: "Cette page n'existe pas",
      body:
        "L'adresse demandée a peut-être été déplacée, ou le lien qui vous a conduit ici est incomplet. Les prestations, le devis et le contact restent à un clic.",
      homeCta: "Revenir à l'accueil",
      servicesCta: "Voir les prestations",
    },
  },

  wizard: {
    title: "Demander un devis",
    close: "Fermer",
    step: (n, total) => `Étape ${n} sur ${total}`,
    next: "Suivant", back: "Retour", cancel: "Annuler", submit: "Envoyer ma demande",
    t1: "Donnez un nom à votre projet",
    t2: "Indiquez le lieu de la mission",
    t3: "Pour quand souhaitez-vous la mission ?",
    t4: "Décrivez votre projet",
    t5: "Quel est votre budget ?",
    t6: "Votre email",
    t7: "Choisissez un mot de passe",
    t8: "Vos informations",
    serviceLabel: "Service", serviceErr: "Choisissez un service.",
    projectNamePh: "Ex. Relevé de la cité B",
    projectNameErr: "Nom de projet requis (256 caractères maximum).",
    place: "Lieu précis",
    placePh: "Adresse, site, commune…",
    placeErr: "Lieu trop long (512 caractères maximum).",
    placeMaint: "Où se trouve le drone actuellement ?",
    timingPh: "Ex. la semaine du 12 janvier",
    timingErr: "Période requise (256 caractères maximum).",
    descPh: "Objectif, surfaces, contraintes d'accès…",
    descErr: "Description de 15 à 2000 caractères.",
    descMaint: "Modèle du drone et panne constatée",
    counter: (n, max) => `${n} / ${max} caractères`,
    budgetErr: "Choisissez une tranche.",
    budgets: { moins30k: "Moins de 30 000 DA", k30_60: "30 000 à 60 000 DA", k60_150: "60 000 à 150 000 DA", plus150k: "Plus de 150 000 DA", unknown: "Je ne sais pas encore" },
    emailPh: "nom@exemple.dz",
    emailErr: "Format d'email invalide.",
    emailRequired: "Email requis.",
    password: "Mot de passe",
    passwordHint: "8 caractères minimum.",
    passwordErr: "8 caractères minimum.",
    clientType: "Vous êtes",
    particulier: "Particulier",
    entreprise: "Entreprise",
    company: "Nom de l'entreprise",
    companyPh: "Raison sociale",
    companyErr: "Nom de l'entreprise requis (120 caractères maximum).",
    taxId: "NIF ou RC",
    taxIdPh: "Facultatif",
    firstName: "Prénom",
    lastName: "Nom",
    nameErr: "Prénom et nom requis (80 caractères maximum).",
    phone: "Téléphone",
    phonePh: "+213 …",
    phoneErr: "Numéro de téléphone invalide.",
    wilayaErr: "Wilaya requise.",
    consent: "J'accepte que mes informations soient utilisées pour traiter ma demande.",
    consentLink: "Données personnelles",
    consentError: "Acceptation requise.",
    recapTitle: "Récapitulatif",
    recapEdit: "Modifier",
    successTitle: "Demande transmise",
    successRef: (r) => `Référence : ${r}`,
    successClose: "Fermer",
    errorTitle: "Envoi impossible",
    errorBody: "Votre demande n'a pas pu être enregistrée. Utilisez un des secours ci-dessous — rien n'est envoyé à votre place.",
    rateLimited: "Trop d'envois récents — réessayez dans une minute.",
    fallbackEmail: "Écrire un e-mail",
    fallbackWhatsapp: "WhatsApp",
    draftNote: "Brouillon restauré.",
    callback: { title: "Être rappelé", slot: "Créneau", matin: "Matin", apresMidi: "Après-midi", service: "Service (facultatif)", submit: "Demander un rappel", success: "Rappel demandé.", slotErr: "Choisissez un créneau." },
  },
  /* Phase 3 — preuve sociale et annonces fournies par la société. Tout est
     null ou vide tant que le propriétaire n'a rien donné : `src/data/site.ts`
     dérive ce qui peut s'afficher, un tableau vide supprime le bloc entier. */
  site: {
    announcement: null,
    announcementClose: "Fermer l'annonce",
    logosTitle: "Clients",
    logos: [],
    reviewsTitle: "Avis",
    reviews: [],
    googleRating: null,
    certification: null,
  },

  /* Phase 3 — « Que voulez-vous faire ? ». Chaque tuile ouvre l'assistant ou
     mène à une page réellement active ; les lignes reprennent des faits déjà
     publiés (activités déclarées, atelier de maintenance, catalogue). */
  intent: {
    title: "Que voulez-vous faire ?",
    aria: "Choisir une démarche",
    tiles: {
      service: { title: "Faire réaliser une prestation", line: "Topographie, suivi de chantier, maintenance — demande en quelques étapes." },
      rental: { title: "Louer un drone", line: "Location d'aéronefs télépilotés, activité déclarée." },
      purchase: { title: "Acheter du matériel", line: "Drones et accessoires, commande sur demande." },
      maintenance: { title: "Faire réparer ou entretenir mon drone", line: "Diagnostic, réparation et étalonnage à l'atelier." },
      training: { title: "Me former", line: "Formation au pilotage de drone." },
    },
    call: "Téléphone",
    write: "Écrivez-nous",
  },

  /* Phase 3 — barre de confiance : uniquement des faits déjà publiés ailleurs
     sur le site (mentions légales, méthode, « après la mission », coordonnées),
     sans répéter l'ouverture (siège à El Tarf, vols supervisés, huit étapes). */
  trust: {
    aria: "Repères",
    items: [
      { term: "Société enregistrée", value: "SARL — activités déclarées au registre de commerce" },
      { term: "Devis avant mission", value: "Le prix dépend de la mission, des livrables et des contraintes d'accès" },
      { term: "Après la mission", value: "Remise des livrables convenus au devis et archivage des données" },
      { term: "Coordonnées publiées", value: "Ligne téléphonique, e-mail et WhatsApp réels" },
    ],
    ratingLabel: "Note Google",
    ratingCount: (n) => `${n} avis`,
    certificationLabel: "Certification",
  },

  /* Phase 3 — les deux offres nommées par le propriétaire. `service` est
     l'`apiValue` canonique que l'assistant pré-sélectionne à l'étape 1 :
     photos / modèle 3D / plans = photogrammétrie, inspection / volumes = suivi
     de chantier. Le visiteur peut changer de service à cette même étape. */
  offers: {
    title: "Offres",
    aria: "Deux offres détaillées",
    expressCta: "Devis express",
    callbackCta: "Être rappelé",
    items: [
      {
        id: "batiment",
        title: "Inspection de bâtiment",
        deliverables: ["Photos", "Modèle 3D", "Plans"],
        service: "Topographie & photogrammétrie",
      },
      {
        id: "terrain",
        title: "Suivi de terrain",
        deliverables: ["Inspection", "Mesure de volumes"],
        service: "Suivi & inspection de chantier",
      },
    ],
  },

  /* Phase 4 — catalogue des prestations par secteur. Les clés sont les
     identifiants de src/data/prestations.ts : une prestation dont la capacité
     est inactive n'est pas rendue, et un identifiant sans libellé ici fait
     échouer check-i18n. */
  prestations: {
    sectors: {
      "construction-btp": { name: "Construction et BTP", lede: "Prestations par drone pour le bâtiment et les travaux publics." },
      "mines-carrieres": { name: "Mines et carrières", lede: "Prestations par drone pour les mines et les carrières." },
      "immobilier": { name: "Immobilier", lede: "Prestations par drone pour l'immobilier." },
      "audiovisuel-medias": { name: "Audiovisuel et médias", lede: "Prestations par drone pour l'audiovisuel et les médias." },
      "agriculture-viticulture": { name: "Agriculture et viticulture", lede: "Prestations par drone pour l'agriculture et la viticulture." },
      "industrie-logistique": { name: "Industrie et logistique", lede: "Prestations par drone pour l'industrie et la logistique." },
    },
    categories: {
      "architecture-urbanisme": "Architecture et urbanisme",
      "chantier": "Chantier",
      "inspection-technique": "Inspection technique",
      "dommages-assurance": "Dommages et assurance",
    },
    items: {
      "archi-illustration-3d": "Illustration 3D sur image réelle",
      "archi-mnt-mns": "Modèle numérique de terrain / de surface",
      "archi-orthophotos": "Orthophotos",
      "archi-panoramas-360": "Panoramas 360°",
      "archi-photogrammetrie": "Photogrammétrie",
      "archi-reconnaissance-terrain": "Reconnaissance de terrain",
      "archi-modelisation-3d": "Modélisation 3D",
      "archi-video-projet": "Vidéo de projet",
      "archi-visite-virtuelle": "Visite virtuelle",
      "chantier-suivi": "Suivi de chantier",
      "chantier-releve-3d": "Relevé 3D",
      "chantier-mesure-surfaces-volumes": "Mesure de surfaces et volumes",
      "chantier-panoramas-360": "Panoramas 360°",
      "chantier-timelapse": "Timelapse",
      "insp-toiture": "Inspection de toiture",
      "insp-zones-difficiles": "Zones difficiles d'accès",
      "insp-panneaux-solaires": "Panneaux solaires",
      "insp-bilan-thermique": "Bilan thermique",
      "insp-thermographie-3d": "Thermographie 3D",
      "insp-detection-fuites": "Détection de fuites",
      "dommages-constat": "Constat de dommages",
      "dommages-vandalisme": "Vandalisme",
      "dommages-vol": "Vol",
      "mines-volumes-stocks": "Volumes de stocks",
      "mines-mnt": "Modèle numérique de terrain",
      "mines-orthophotos": "Orthophotos",
      "mines-suivi-avancement": "Suivi d'avancement",
      "mines-inspection-fronts": "Inspection visuelle des fronts",
      "immo-plan-toiture": "Plan de toiture",
      "immo-mesure-surfaces": "Mesure de surfaces",
      "immo-inspection-toiture": "Inspection de toiture",
      "immo-photos-aeriennes": "Photos aériennes",
      "immo-video-bien": "Vidéo du bien",
      "av-mariages": "Mariages",
      "av-evenements": "Événements",
      "av-films-entreprise": "Films d'entreprise",
      "av-communication-institutionnelle": "Communication institutionnelle",
      "av-tourisme": "Tourisme",
      "agri-cartographie-ndvi": "Cartographie NDVI",
      "agri-suivi-cultures": "Suivi des cultures",
      "agri-cartographie-parcelles": "Cartographie de parcelles",
      "ind-pylones": "Pylônes",
      "ind-eoliennes": "Éoliennes",
      "ind-panneaux-solaires": "Panneaux solaires",
      "ind-canalisations": "Canalisations",
      "ind-logistique": "Logistique",
      "ind-inspection-technique": "Inspection technique",
      "ind-evaluation-dommages": "Évaluation des dommages",
    },
    priceEntries: {
      "calcul-volume": "Calcul de volume",
      "cartographie-multispectrale": "Cartographie multispectrale",
      "inspection-facades-balcons": "Inspection de façades et balcons",
      "inspection-toiture": "Inspection de toiture",
      "panneaux-solaires": "Panneaux solaires",
      "plan-toiture": "Plan de toiture",
      "photo-video-immobilieres": "Photo et vidéo immobilières",
      "photo-video-aeriennes": "Photo et vidéo aériennes",
      "realisation-video": "Réalisation vidéo",
      "liaison-radio-panoramas": "Liaison radio et vues panoramiques 360°",
    },
    priceAudiences: {
      "copropriete": "Copropriété",
      "particulier": "Particulier",
      "entreprise": "Entreprise",
    },
  },


  /* Phase 5 — `/support`. Les intitulés et les sujets suivent
     src/data/support.ts : un sujet dont la capacité est inactive n'est jamais
     rendu, mais ses chaînes restent ici et reviennent avec la capacité. */
  support: {
    meta: {
      title: "Support — FEL DRONE",
      description: "Une demande en cours ? Dites-nous ce qu'elle concerne et nous revenons vers vous.",
    },
    eyebrow: "Support",
    title: "Nous sommes là pour la suite.",
    lede: "Une mission en cours, une location, une formation — dites-nous ce que votre demande concerne.",
    alreadyClient: "Je suis déjà client",
    discover: "Je découvre vos services",
    concernTitle: "Votre demande concerne",
    concerns: { prestation: "Prestation", location: "Location", formation: "Formation" },
    topicTitle: "Sujet",
    topics: {
      prestation: {
        "date-mission": "Changer la date de mission",
        livrable: "Modifier un livrable",
        "reseau-pilotes": "Rejoindre le réseau de pilotes",
        autre: "Autre",
      },
      location: {
        accessoire: "Ajouter un accessoire ou un drone",
        casse: "Casse ou remplacement",
        "modifier-location": "Modifier ma location",
        autre: "Autre",
      },
      formation: {
        "cours-en-ligne": "Accès aux cours en ligne",
        "changer-dates": "Changer les dates",
        "rappel-instructeur": "Être rappelé par un instructeur",
        attestation: "Attestation manquante",
        financement: "Documents de financement",
        "aide-mission": "Aide sur une mission",
        "devenir-instructeur": "Devenir instructeur",
        autre: "Autre",
      },
    },
    form: {
      name: "Nom",
      namePlaceholder: "Prénom et nom",
      phone: "Téléphone",
      phonePlaceholder: "+213 …",
      email: "Email",
      emailPlaceholder: "vous@exemple.dz",
      reference: "Référence de la demande (facultatif)",
      referencePlaceholder: "Ex. AB12CD34",
      referenceHint: "La référence figure dans l'e-mail de confirmation reçu après votre demande.",
      message: "Votre message",
      messagePlaceholder: "Décrivez la situation : ce qui est prévu, ce que vous souhaitez changer.",
      honeypot: "Ne pas remplir",
      required: "Champs",
      submit: "Envoyer ma demande",
      submitting: "Envoi en cours…",
      footnote: "requis. Votre demande est enregistrée et sert uniquement à vous répondre.",
      errors: {
        nameRequired: "Merci d'indiquer votre nom.",
        nameLength: "Entre 2 et 80 caractères.",
        phoneRequired: "Un numéro nous permet de vous rappeler.",
        phoneInvalid: "Numéro invalide — ex. +213 6 61 61 33 99.",
        emailRequired: "Une adresse e-mail nous permet de vous répondre.",
        emailInvalid: "Format d'email invalide.",
        referenceLength: "64 caractères maximum.",
        messageRequired: "Décrivez votre demande.",
        messageShort: "Quelques mots de plus (15 caractères minimum).",
        messageLong: "3 000 caractères maximum.",
        rateLimited: "Trop d'envois récents — réessayez dans une minute.",
      },
      successTitle: "Demande transmise",
      successRef: (r) => `Référence : ${r}`,
      successBody: "Nous revenons vers vous au sujet de votre demande.",
      successAgain: "Envoyer une autre demande",
      errorTitle: "Envoi impossible",
      errorBody: "Votre demande n'a pas pu être enregistrée. Utilisez un des secours ci-dessous — rien n'est envoyé à votre place.",
      offlineTitle: "Formulaire momentanément indisponible — rien n'a été envoyé.",
      offlineBody: (phone) => `Votre message est prêt : envoyez-le par email pré-rempli ou appelez le ${phone}.`,
      offlineEmail: "Envoyer par email",
      mailtoSubject: (topic) => `Support — ${topic}`,
    },
    faqTitle: "Une question fréquente ?",
    faqLink: "Voir les questions fréquentes",
  },

  /* Phase 6 — location (`/location`). Les cartes de libellés sont indexées par
     les identifiants de src/data/fleet.ts : elles contiennent aussi les
     identifiants que le propriétaire n'a pas encore employés, ce qui ne coûte
     rien et réduit l'ajout d'un drone à de la saisie de données. `drones` reste
     vide tant que la flotte est vide. */
  rental: {
    meta: {
      title: "Location de drone — FEL DRONE",
      description: "Location de drones télépilotés sous supervision opérationnelle. Démarche, réservation et demande de modèle.",
    },
    eyebrow: "Location",
    title: "Louer un drone, encadré.",
    lede: "Location soumise aux autorisations prévues par la réglementation en vigueur, sous supervision opérationnelle.",
    legalNote: "Location soumise aux autorisations prévues par la réglementation en vigueur.",
    supervision: "La location s'effectue sous supervision opérationnelle.",
    chooseDrone: "Choisir mon drone",
    fromPrice: (amount, currency) => `À partir de ${amount} ${currency}`,
    featuredTitle: "Offre mise en avant",
    advantagesTitle: "Avantages",
    bestTitle: "Les meilleures locations",
    seeAll: "Voir tous les drones",
    howTitle: "Comment ça marche",
    steps: {
      choisir: { title: "Choisir", body: "Vous choisissez le modèle, ou vous nous laissez vous conseiller." },
      reserver: { title: "Réserver", body: "Vous indiquez la date de début et la durée souhaitée." },
      utiliser: { title: "Utiliser", body: "La location s'effectue sous supervision opérationnelle." },
      restituer: { title: "Restituer ou changer", body: "Vous restituez le matériel, ou vous changez de modèle." },
    },
    testimonialTitle: "Témoignage",
    compareTitle: "Louer ou acheter",
    compareRent: "Louer",
    compareBuy: "Acheter",
    comparison: {
      "cout-depart": { label: "Coût de départ", rent: "Apport et loyers", buy: "Prix d'achat complet" },
      "changement-drone": { label: "Changement de drone", rent: "Possible en cours de location", buy: "Revente puis nouvel achat" },
      polyvalence: { label: "Polyvalence", rent: "Modèle adapté à chaque mission", buy: "Un seul modèle" },
      "assurance-casse": { label: "Assurance casse", rent: "Selon les conditions de location", buy: "À souscrire séparément" },
      "cadeaux-bienvenue": { label: "Cadeaux de bienvenue", rent: "Selon les conditions de location", buy: "Selon le revendeur" },
      "dechets-electroniques": { label: "Moins de déchets électroniques", rent: "Matériel partagé et entretenu", buy: "Matériel conservé" },
    },
    emptyFleetTitle: "Aucun modèle n'est publié pour le moment.",
    emptyFleetBody: "Dites-nous ce dont vous avez besoin : nous étudions la demande et revenons vers vous avec une proposition.",
    dronesMeta: {
      title: "Drones en location — FEL DRONE",
      description: "Les drones disponibles à la location, leurs formules et leurs accessoires.",
    },
    dronesTitle: "Drones en location",
    dronesLede: "Chaque modèle indique sa catégorie, son apport et ce qui est inclus.",
    badges: {
      new: "Nouveau",
      popular: "Très demandé",
      unavailable: "Indisponible",
      preorder: "En précommande",
    },
    priceLabel: "Prix",
    depositLabel: "Apport",
    categoryLabel: "Catégorie",
    insuranceIncluded: "Assurance casse incluse",
    insuranceNotIncluded: "Assurance casse non incluse",
    perDay: "/ jour",
    preorderTitle: "En précommande",
    preorderCta: "Précommander",
    notifyCta: "Me prévenir",
    notifyDone: "C'est noté — nous vous prévenons dès que le modèle est disponible.",
    notifyEmail: "Adresse e-mail",
    notifyEmailInvalid: "Format d'email invalide.",
    otherModel: "Autre modèle ou accessoire ? Envoyer une demande",
    accessoriesTitle: "Accessoires",
    categories: {
      compact: "Compact",
      polyvalent: "Polyvalent",
      professionnel: "Professionnel",
      cinema: "Cinéma",
    },
    packItems: {
      drone: "Drone",
      batteries: "Batteries",
      radiocommande: "Radiocommande",
      sac: "Sac de transport",
      valise: "Valise de transport",
      helices: "Hélices de rechange",
      chargeur: "Chargeur",
      "filtres-nd": "Filtres ND",
      "carte-memoire": "Carte mémoire",
    },
    advantages: {
      "assurance-casse": "Assurance casse",
      livraison: "Livraison",
      "changement-modele": "Changement de modèle",
    },
    plans: {
      "sans-engagement": "Sans engagement",
      "avec-engagement": "Avec engagement",
    },
    damageLines: {
      "chocs-legers": "Chocs légers sur hélices ou train",
      batterie: "Batterie hors d'usage",
      "dommages-structurels": "Dommages structurels",
      perte: "Perte du drone",
      vol: "Vol",
      eau: "Immersion ou dégât des eaux",
      negligence: "Utilisation non conforme ou négligence",
    },
    faqQuestions: {
      neufs: "Les drones sont-ils neufs ?",
      apport: "Pourquoi un apport ?",
      changement: "Puis-je changer de drone ?",
      choix: "Quel drone choisir ?",
      delai: "Quel délai de livraison ?",
      achat: "Puis-je acheter le drone ?",
    },
    packTitle: "Votre pack",
    presentationTitle: "Présentation",
    includedTitle: "Avantages inclus",
    plansTitle: "Formules",
    specsTitle: "Caractéristiques",
    specLabels: {
      mass: "Masse",
      endurance: "Autonomie",
      range: "Portée",
      wind: "Vent maximal",
      camera: "Caméra",
      photo: "Photo",
      video: "Vidéo",
      obstacles: "Détection d'obstacles",
    },
    damageTitle: "Casse et remplacement",
    damageCovered: "Couvert",
    damageNotCovered: "Non couvert",
    damageCost: "Coût de remplacement",
    optionalAccessories: "Accessoires en option",
    faqTitle: "Questions fréquentes",
    otherRentals: "Autres locations",
    detailCta: "Voir le modèle",
    booking: {
      title: "Réserver une location",
      lede: "Indiquez le modèle, la période et le lieu : nous répondons avec une proposition.",
      droneLabel: "Drone souhaité",
      droneAdvice: "Conseillez-moi",
      startDate: "Date de début",
      durationLabel: "Durée",
      durations: {
        "1-jour": "1 jour",
        "2-jours": "2 jours",
        "3-jours": "3 jours",
        "1-semaine": "1 semaine",
        "2-semaines": "2 semaines",
        "1-mois": "1 mois",
        autre: "Autre durée",
      },
      accessoriesLabel: "Accessoires souhaités",
      wilaya: "Wilaya",
      wilayaPlaceholder: "Ex. El Tarf, Annaba…",
      name: "Nom",
      namePlaceholder: "Prénom et nom",
      phone: "Téléphone",
      phonePlaceholder: "+213 …",
      email: "Email (facultatif)",
      emailPlaceholder: "vous@exemple.dz",
      message: "Précisions utiles",
      messagePlaceholder: "Type de mission, contraintes d'accès, période exacte.",
      consent: "La location s'effectue sous supervision opérationnelle.",
      conditions: "J'ai lu les conditions de location.",
      honeypot: "Ne pas remplir",
      required: "Champs",
      submit: "Envoyer ma demande",
      submitting: "Envoi en cours…",
      footnote: "requis. Votre demande est enregistrée et sert uniquement à vous répondre.",
      errors: {
        nameRequired: "Merci d'indiquer votre nom.",
        nameLength: "Entre 2 et 80 caractères.",
        phoneRequired: "Un numéro nous permet de vous rappeler.",
        phoneInvalid: "Numéro invalide — ex. +213 6 61 61 33 99.",
        emailInvalid: "Format d'email invalide.",
        startDateRequired: "Indiquez une date de début.",
        durationRequired: "Choisissez une durée.",
        wilayaRequired: "Indiquez la wilaya.",
        wilayaLength: "Entre 2 et 80 caractères.",
        consentRequired: "Merci de confirmer la supervision opérationnelle.",
        conditionsRequired: "Merci d'accepter les conditions de location.",
        messageLong: "3 000 caractères maximum.",
        rateLimited: "Trop d'envois récents — réessayez dans une minute.",
      },
      successTitle: "Demande transmise",
      successRef: (r) => `Référence : ${r}`,
      successBody: "Nous revenons vers vous avec une proposition de location.",
      successAgain: "Envoyer une autre demande",
      errorTitle: "Envoi impossible",
      errorBody: "Votre demande n'a pas pu être enregistrée. Utilisez un des secours ci-dessous — rien n'est envoyé à votre place.",
      offlineTitle: "Formulaire momentanément indisponible — rien n'a été envoyé.",
      offlineBody: (phone) => `Votre message est prêt : envoyez-le par email pré-rempli ou appelez le ${phone}.`,
      offlineEmail: "Envoyer par email",
      mailtoSubject: "Demande de location — FEL DRONE",
    },
    drones: {},
  },

  /* Phase 7 — boutique (`/boutique`). `products` est indexé par `Product.id` et
     reste vide tant que le catalogue est vide ; les cartes de libellés portent
     déjà les identifiants que le propriétaire n'a pas employés, si bien que
     l'ajout d'un produit se limite à de la saisie dans un seul fichier. */
  shop: {
    meta: {
      title: "Boutique drone — FEL DRONE",
      description: "Drones, accessoires et pièces de rechange. Demande de produit, sans panier ni paiement en ligne.",
    },
    eyebrow: "Boutique",
    title: "Drones, accessoires et pièces.",
    lede: "Vente soumise aux autorisations prévues par la réglementation en vigueur. Aucun panier, aucun paiement en ligne : vous demandez un produit, nous revenons vers vous.",
    legalNote: "Vente soumise aux autorisations prévues par la réglementation en vigueur.",
    categoriesTitle: "Catégories",
    categories: { drones: "Drones", accessoires: "Accessoires", pieces: "Pièces de rechange" },
    availability: { in_stock: "Disponible", on_request: "Sur demande", unavailable: "Indisponible" },
    priceLabel: "Prix",
    featuredTitle: "Produit mis en avant",
    sheetCta: "Voir la fiche",
    askCta: "Demander ce produit",
    noBasket: "Ni panier ni paiement en ligne — une demande, puis une réponse.",
    emptyTitle: "Dites-nous ce que vous cherchez",
    emptyBody: "Aucun produit n'est publié pour le moment. Décrivez le matériel dont vous avez besoin : nous étudions la demande et revenons vers vous.",
    specsTitle: "Caractéristiques",
    specLabels: {
      masse: "Masse",
      autonomie: "Autonomie",
      portee: "Portée",
      camera: "Caméra",
      capteur: "Capteur",
      compatibilite: "Compatibilité",
      materiau: "Matériau",
      reference: "Référence",
    },
    otherProducts: "Autres produits",
    sheetMeta: (name) => `${name} — demande de produit, sans panier ni paiement en ligne.`,
    request: {
      title: "Demander un produit",
      lede: "Indiquez le produit et vos coordonnées : nous répondons avec une proposition.",
      productLabel: "Produit",
      productAdvice: "Dites-nous ce que vous cherchez",
      name: "Nom",
      namePlaceholder: "Prénom et nom",
      phone: "Téléphone",
      phonePlaceholder: "+213 …",
      email: "Email (facultatif)",
      emailPlaceholder: "vous@exemple.dz",
      message: "Précisions utiles",
      messagePlaceholder: "Quantité, usage prévu, délai souhaité.",
      honeypot: "Ne pas remplir",
      required: "Champs",
      submit: "Envoyer ma demande",
      submitting: "Envoi en cours…",
      footnote: "requis. Votre demande est enregistrée et sert uniquement à vous répondre.",
      errors: {
        nameRequired: "Merci d'indiquer votre nom.",
        nameLength: "Entre 2 et 80 caractères.",
        phoneRequired: "Un numéro nous permet de vous rappeler.",
        phoneInvalid: "Numéro invalide — ex. +213 6 61 61 33 99.",
        emailInvalid: "Format d'email invalide.",
        messageLong: "3 000 caractères maximum.",
        rateLimited: "Trop d'envois récents — réessayez dans une minute.",
      },
      successTitle: "Demande transmise",
      successRef: (r) => `Référence : ${r}`,
      successBody: "Nous revenons vers vous avec une proposition pour ce produit.",
      successAgain: "Envoyer une autre demande",
      errorTitle: "Envoi impossible",
      errorBody: "Votre demande n'a pas pu être enregistrée. Utilisez un des secours ci-dessous — rien n'est envoyé à votre place.",
      offlineTitle: "Formulaire momentanément indisponible — rien n'a été envoyé.",
      offlineBody: (phone) => `Votre message est prêt : envoyez-le par email pré-rempli ou appelez le ${phone}.`,
      offlineEmail: "Envoyer par email",
      mailtoSubject: "Demande de produit — FEL DRONE",
    },
    products: {},
  },

  /* Phase 8 — `/reglementation` (toujours visible) et `/formation` (FORMATION).
     Les faits réglementaires sont les trois dictés par le propriétaire, mot pour
     mot, avec le lien du Journal officiel ; rien n'est ajouté, interprété ni
     étendu. */
  regulation: {
    meta: {
      title: "Réglementation drone en Algérie — FEL DRONE",
      description: "Le cadre applicable aux drones : Journal officiel n° 72 du 30 octobre 2025, certificat de conformité, autorisation et agrément.",
    },
    eyebrow: "Réglementation",
    title: "Le cadre applicable aux drones.",
    lede: "Trois faits, tels que publiés. Rien d'autre n'est affirmé sur cette page.",
    factsTitle: "Ce que dit le cadre en vigueur",
    facts: [
      {
        title: "Journal officiel n° 72 du 30 octobre 2025",
        body: "Le Journal officiel n° 72 du 30 octobre 2025 encadre les drones.",
      },
      {
        title: "Certificat de conformité et autorisation",
        body: "Un certificat de conformité et une autorisation du Centre national des systèmes d'aéronefs sans pilote à bord sont nécessaires avant d'importer, d'utiliser ou de vendre un drone.",
      },
      {
        title: "Agrément des sociétés commerciales",
        body: "Les sociétés commerciales ont besoin d'un agrément renouvelable tous les deux ans.",
      },
    ],
    sourceLabel: "Journal officiel de la République algérienne",
    sourceNote: "Les textes font foi. Cette page ne les remplace pas et ne les interprète pas.",
    trainingCta: "Voir les formations",
    quoteCta: "Demander un devis",
  },

  /* Phase 8 — `/formation`. `courses` est indexé par les identifiants de
     src/data/training.ts : une formation dont tous les champs sont null
     n'affiche que son nom, et une formation sans donnée n'est pas listée. */
  training: {
    meta: {
      title: "Formation drone — FEL DRONE",
      description: "Formations au pilotage et aux applications du drone : programmes, volumes horaires, places et demande de devis.",
    },
    eyebrow: "Formation",
    title: "Se former au drone.",
    lede: "Chaque formation indique seulement ce qui est établi : volumes horaires, places, prérequis, prix et programme.",
    coursesTitle: "Formations",
    courses: {
      complete: {
        name: "Formation complète",
        tagline: "Pilotage, sécurité et applications — le parcours entier.",
        program: [],
      },
      acceleree: {
        name: "Formation accélérée",
        tagline: "L'essentiel du pilotage sur un volume réduit.",
        program: [],
      },
      "specialisation-photogrammetrie": {
        name: "Spécialisation technique — photogrammétrie",
        tagline: "Acquisition, traitement et livrables photogrammétriques.",
        program: [],
      },
      "specialisation-thermographie": {
        name: "Spécialisation technique — thermographie",
        tagline: "Acquisition thermique et lecture des résultats.",
        program: [],
      },
      "specialisation-multispectral": {
        name: "Spécialisation technique — cartographie multispectrale",
        tagline: "Acquisition multispectrale et indices.",
        program: [],
      },
      "specialisation-epandage": {
        name: "Spécialisation technique — épandage agricole",
        tagline: "Préparation, épandage et suivi.",
        program: [],
      },
      "specialisation-surveillance": {
        name: "Spécialisation technique — surveillance",
        tagline: "Missions de surveillance et compte rendu.",
        program: [],
      },
      "module-cadreur": { name: "Module Cadreur", tagline: "Cadrage et images aériennes.", program: [] },
      "module-photogrammetrie": { name: "Module Photogrammétrie", tagline: "Traitement photogrammétrique.", program: [] },
      "module-thermographie": { name: "Module Thermographie", tagline: "Traitement thermique.", program: [] },
    },
    fieldLabels: {
      remoteHours: "Heures à distance",
      onsiteHours: "Heures en présentiel",
      seats: "Places",
      prerequisites: "Prérequis",
      price: "Prix",
      programPdf: "Programme (PDF)",
    },
    seatsValue: (n) => `${n} place${n > 1 ? "s" : ""}`,
    priceValue: (amount, currency) => `${amount} ${currency}`,
    quoteCta: "Demander un devis",
    callbackCta: "Être rappelé",
    extrasTitle: "Les petits plus",
    extras: {
      "support-pedagogique": "Support pédagogique remis",
      "pret-materiel": "Matériel prêté pendant la session",
      "suivi-post-formation": "Suivi après la formation",
      "groupe-restreint": "Groupe restreint",
    },
    prerequisites: {
      aucun: "Aucun prérequis",
      bases: "Bases du pilotage",
      photogrammetrie: "Notions de photogrammétrie",
      thermographie: "Notions de thermographie",
    },
    fundingTitle: "Financement",
    citiesTitle: "Villes",
    faqTitle: "Infos pratiques",
    faq: {},
    noAuthorisationHelp:
      "Nous ne proposons pas d'accompagnement aux autorisations réglementaires : cette page décrit le cadre, elle ne se substitue pas aux démarches auprès des autorités.",
    emptyTitle: "Aucune formation n'est publiée pour le moment.",
    emptyBody: "Dites-nous ce que vous cherchez à acquérir : nous étudions la demande et revenons vers vous.",
    assistant: {
      title: "Demander une formation",
      step: (n, total) => `Étape ${n} sur ${total}`,
      courseLabel: "Quelle formation ?",
      courseErr: "Choisissez une formation.",
      headcountLabel: "Combien de stagiaires ?",
      headcounts: { un: "1", deux: "2", trois: "3", plus: "3 ou plus" },
      headcountErr: "Indiquez le nombre de stagiaires.",
      namesLabel: "Noms des stagiaires (facultatif)",
      namesPlaceholder: "Un nom par ligne",
      namesOptional: "Facultatif — vous pouvez les communiquer plus tard.",
      modeLabel: "Où se déroule la formation ?",
      modes: { centre: "Au centre", site: "Sur site" },
      modeErr: "Choisissez le lieu.",
      wilayaLabel: "Wilaya du site",
      wilayaPlaceholder: "Ex. El Tarf, Annaba…",
      wilayaErr: "Indiquez la wilaya (2 caractères minimum).",
      startLabel: "Quand souhaitez-vous démarrer ?",
      starts: { tot: "Au plus tôt", mois: "Dans les prochains mois", semaine: "Une semaine précise" },
      startWeekLabel: "Quelle semaine ?",
      startWeekPlaceholder: "Ex. semaine du 12 janvier",
      startErr: "Choisissez un démarrage.",
      contactTitle: "Vos coordonnées",
      emailLabel: "E-mail (facultatif)",
      recapLabels: {
        course: "Formation",
        headcount: "Stagiaires",
        names: "Noms",
        mode: "Lieu",
        wilaya: "Wilaya",
        start: "Démarrage",
      },
      againLabel: "Nouvelle demande",
      next: "Suivant",
      back: "Retour",
      submit: "Envoyer ma demande",
      submitting: "Envoi en cours…",
    },
  },

  accounts: {
    signIn: "Se connecter",
    signOut: "Se déconnecter",
    mySpace: "Mon espace",
    connect: "Se connecter",
    createAccount: "Créer un compte",
    noAccount: "Vous n'avez pas de compte ?",
    alreadyAccount: "Vous avez déjà un compte ?",
    emailLabel: "Adresse e-mail",
    passwordLabel: "Mot de passe",
    passwordHint: "8 caractères minimum.",
    newPasswordLabel: "Nouveau mot de passe",
    confirmPasswordLabel: "Confirmer le mot de passe",
    passwordMismatch: "Les deux mots de passe ne correspondent pas.",
    forgot: "Mot de passe oublié ?",
    signUpSent: (email) => `Un e-mail de confirmation vient d'être envoyé à ${email}. Confirmez-le pour pouvoir vous connecter.`,
    whatFor: "À quoi sert le compte",
    whatForItems: [
      "Vos demandes, avec leur référence et leur statut",
      "Vos locations, sans avoir à les redonner",
      "Vos coordonnées pré-remplies à la prochaine demande",
    ],
    requestsTitle: "Mes demandes",
    requestsEmpty: "Aucune demande pour le moment. Une demande faite avec ce compte apparaîtra ici.",
    rentalsTitle: "Mes locations",
    rentalsEmpty: "Aucune location pour le moment.",
    columns: { reference: "Référence", date: "Date", type: "Type", status: "Statut" },
    loading: "Chargement…",
    retry: "Réessayer",
    signedInAs: (email) => `Connecté : ${email}`,
    forgotTitle: "Mot de passe oublié",
    forgotBody: "Indiquez l'adresse e-mail du compte : un lien de réinitialisation y est envoyé.",
    forgotSubmit: "Envoyer le lien",
    forgotSent: (email) => `Si un compte existe pour ${email}, un lien de réinitialisation vient de lui être envoyé.`,
    resetTitle: "Nouveau mot de passe",
    resetBody: "Choisissez un nouveau mot de passe pour votre compte.",
    resetSubmit: "Enregistrer le mot de passe",
    resetDone: "Mot de passe enregistré.",
    wizardAccountTitle: "Créer un compte",
    wizardAccountBody:
      "Un mot de passe permet de retrouver cette demande dans « Mon espace ». Vous pouvez continuer sans compte : la demande part de la même façon.",
    wizardSkip: "Continuer sans compte",
    errors: {
      "not-configured": "Les comptes clients ne sont pas activés.",
      "invalid-credentials": "Adresse e-mail ou mot de passe incorrect.",
      "email-taken": "Cette adresse e-mail a déjà un compte. Connectez-vous.",
      "weak-password": "Mot de passe trop court : 8 caractères minimum.",
      "email-not-confirmed": "Confirmez votre adresse e-mail avant de vous connecter.",
      "rate-limited": "Trop de tentatives. Réessayez dans quelques minutes.",
      network: "Connexion impossible. Vérifiez votre réseau puis réessayez.",
      "invalid-session": "Session expirée. Merci de vous reconnecter.",
      unknown: "La demande n'a pas abouti. Réessayez ou contactez-nous.",
    },
  },

  /* Phase 10 — `/rejoindre` : le réseau de pilotes (`type: "pilot"`). Aucune
     mission ni rémunération n'est promise : la page recueille un profil. */
  join: {
    title: "Rejoindre le réseau de pilotes.",
    lede: "Vous pilotez et vous cherchez des missions ? Laissez votre profil : nous revenons vers vous quand une mission correspond.",
    droneLabel: "Drone possédé",
    dronePlaceholder: "Ex. DJI Mavic 3, aile fixe…",
    authorisationsLabel: "Autorisations ou certificats",
    authorisationsPlaceholder: "Ex. certificat de télépilote, autorisation CNSAPB…",
    experienceLabel: "Expérience",
    experiencePlaceholder: "Années, types de missions, logiciels de traitement…",
    wilayaLabel: "Wilaya d'intervention",
    wilayaPlaceholder: "Ex. El Tarf, Annaba…",
    note: "Rien n'est garanti : aucune mission, aucune rémunération et aucun engagement ne sont promis par ce formulaire.",
    submit: "Envoyer mon profil",
    submitting: "Envoi en cours…",
    sentTitle: "Profil transmis",
    sentBody: "Nous le conservons et revenons vers vous si une mission correspond.",
    sentReference: (reference) => `Référence : ${reference}`,
    errors: {
      drone: "Indiquez le drone que vous pilotez.",
      experience: "Décrivez votre expérience (15 caractères minimum).",
      wilaya: "Indiquez la wilaya (2 caractères minimum).",
      send: "L'envoi n'a pas abouti. Réessayez ou écrivez à contact.feldrone@gmail.com.",
      rateLimited: "Trop d'envois récents — réessayez dans une minute.",
    },
  },

  /* Phase 10 — `/recrutement`. Les offres viennent de src/data/jobs.ts ; aucune
     n'est inventée, donc les index sont vides tant qu'aucune offre n'existe. */
  jobs: {
    offersTitle: "Offres",
    offers: {},
    tasksTitle: "Missions",
    tasks: {},
    requirementsTitle: "Profil recherché",
    requirements: {},
    contracts: { cdi: "CDI", cdd: "CDD", stage: "Stage", freelance: "Freelance" },
    cityLabel: "Lieu",
    closingLabel: (date) => `Candidatures jusqu'au ${date}`,
    applyCta: "Postuler",
    emptyTitle: "Aucune offre n'est ouverte pour le moment.",
    emptyBody: "Une candidature spontanée est toujours étudiée : dites-nous ce que vous savez faire et où.",
    spontaneousTitle: "Candidature spontanée",
    spontaneousBody: "Décrivez votre profil, vos compétences drone et votre wilaya. Nous répondons quand une place correspond.",
    messageLabel: "Votre candidature",
    messagePlaceholder: "Parcours, compétences, drone maîtrisé, wilaya, disponibilité…",
    submit: "Envoyer ma candidature",
    submitting: "Envoi en cours…",
    sentTitle: "Candidature transmise",
    sentBody: "Nous la conservons et revenons vers vous si une place correspond.",
    sentReference: (reference) => `Référence : ${reference}`,
    againLabel: "Nouvelle candidature",
    errors: {
      message: "Décrivez votre candidature (15 caractères minimum).",
      send: "L'envoi n'a pas abouti. Réessayez ou écrivez à contact.feldrone@gmail.com.",
      rateLimited: "Trop d'envois récents — réessayez dans une minute.",
    },
  },

  /* Phase 10 — `/blog`. Les articles viennent de src/data/blog.ts ; tant que la
     liste est vide la route n'est pas publiée et rien de ceci n'est rendu. */
  blog: {
    featuredTitle: "À la une",
    latestTitle: "Articles",
    filtersTitle: "Catégories",
    allCategories: "Toutes",
    categories: {
      technique: "Technique",
      reglementation: "Réglementation",
      chantier: "Chantier",
      societe: "Société",
    },
    posts: {},
    readingTime: (minutes) => `${minutes} min de lecture`,
    readCta: "Lire l'article",
    backToBlog: "Tous les articles",
    emptyTitle: "Aucun article n'est publié.",
    emptyBody: "Le blog ouvre quand un premier article est écrit et traduit — aucun article n'est inventé.",
  },

  media: {
    caption: "Photo d'illustration",
    hero: img(heroImage),
    control: img(controlImage),
    safety: img(safetyImage),
    services: {
      topographie: img(serviceImages.topographie),
      inspection: img(serviceImages.inspection),
      maintenance: img(serviceImages.maintenance),
      thermographie: img(serviceImages.thermographie),
      agriculture: img(serviceImages.agriculture),
      vente: img(serviceImages.vente),
      location: img(serviceImages.location),
      prestations: img(serviceImages.prestations),
    },
  },
};
