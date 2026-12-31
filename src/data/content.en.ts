/**
 * FEL DRONE — English dictionary.
 *
 * B2B English for an Algerian drone operator: factual, restrained, no
 * marketing inflation. Mirrors `content.fr.ts` field for field — same facts,
 * same caveats, no claim added or removed in translation. A specification that
 * is not verified is not published at all rather than carrying a marker (C2 —
 * see `data/sections.ts`).
 *
 * Service identifiers sent to POST /api/quote stay canonical (French) in
 * `apiValue`: only the visible labels change with the language.
 */
import { serviceImages } from "../lib/images";
import type { Dictionary } from "../i18n/types";

const services: Dictionary["services"]["list"] = [
  {
    slug: "topographie",
    index: "01",
    title: "Surveying & photogrammetry",
    tag: "Surveys",
    intro:
      "Aerial drone surveys for georeferenced orthophotos, digital models and plans.",
    points: [
      "Georeferenced orthophotos — demonstration example",
      "Digital terrain models (DTM)",
      "Topographic plans",
    ],
    steps: [
      "Site scoping and definition of deliverables",
      "Flight plan and regulatory checks",
      "Acquisition and on-site quality control",
      "Processing and delivery",
    ],
    cta: { label: "Request a quote", verb: "devis" },
    image: serviceImages.topographie,
    apiValue: "Topographie & photogrammétrie",
    priority: "primary",
  },
  {
    slug: "suivi-chantier",
    index: "02",
    title: "Site monitoring & inspection",
    tag: "Construction",
    intro:
      "Progress monitoring and regular visual inspection of the site — time-stamped documentation and technical observations, with no guarantee of outcome.",
    points: [
      "Periodic photographic monitoring",
      "Documentation of sensitive areas",
      "Safety and technical observations",
    ],
    steps: [
      "Definition of the perimeter and points of attention",
      "Flight plan and access authorisations",
      "Photo and video acquisition",
      "Progress report",
    ],
    cta: { label: "Request a service", verb: "prestation" },
    image: serviceImages.inspection,
    apiValue: "Suivi & inspection de chantier",
    priority: "primary",
  },
  {
    slug: "maintenance",
    index: "03",
    title: "Drone maintenance & diagnostics",
    tag: "Workshop",
    intro:
      "Diagnostics, repair and calibration of drones and sensors — traceability at every step.",
    points: [
      "In-depth technical diagnostics",
      "Repair and return to service",
      "Calibration and adjustment",
    ],
    steps: [
      "Diagnostics and quotation",
      "Technical inspection",
      "Workshop intervention",
      "Final verification and hand-back",
    ],
    cta: { label: "Request a quote", verb: "devis" },
    image: serviceImages.maintenance,
    apiValue: "Maintenance & diagnostic drone",
    priority: "primary",
  },
  {
    slug: "thermographie",
    index: "04",
    title: "Thermal imaging",
    tag: "Inspection",
    intro:
      "Drone-based thermal inspection for temperature surveys, adapted to the requirement and site accessibility.",
    points: [
      "Aerial thermal surveys — demonstration example",
      "Detection of thermal anomalies",
      "Visual report",
    ],
    steps: [
      "Scoping of the area and objectives",
      "Flight plan and acquisition conditions",
      "Thermal acquisition",
      "Delivery of visuals and observations",
    ],
    cta: { label: "Request a service", verb: "prestation" },
    image: serviceImages.thermographie,
    apiValue: "Thermographie",
    priority: "secondary",
  },
  {
    slug: "agriculture",
    index: "05",
    title: "Agriculture",
    tag: "Precision",
    intro:
      "Agricultural drone imaging (NDVI, plot monitoring) — services on study, with no yield promise.",
    points: [
      "NDVI imagery — demonstration example",
      "Plot monitoring",
      "Vigour maps",
    ],
    steps: [
      "Definition of the plot and the objective",
      "Flight plan and acquisition window",
      "Acquisition",
      "Delivery of the maps",
    ],
    cta: { label: "Request a service", verb: "prestation" },
    image: serviceImages.agriculture,
    apiValue: "Agriculture",
    priority: "secondary",
  },
  {
    slug: "vente",
    index: "06",
    title: "Equipment sales",
    tag: "Sales",
    intro:
      "Professional drones and accessories — selected for the use case, tested before hand-over.",
    points: [
      "Professional aircraft",
      "Sensors and accessories",
      "Spare parts",
    ],
    steps: [
      "Requirement and use-case definition",
      "Equipment selection and configuration",
      "Testing and checks before hand-over",
      "Delivery and hand-over briefing",
    ],
    cta: { label: "Request a quote", verb: "devis" },
    image: serviceImages.vente,
    apiValue: "Vente",
    priority: "secondary",
  },
  {
    slug: "location",
    index: "07",
    title: "Equipment rental",
    tag: "Fleet",
    intro:
      "Occasional provision of maintained aircraft under strict operational supervision.",
    points: [
      "Maintained and calibrated fleet",
      "Operational supervision",
      "One-off missions",
    ],
    steps: [
      "Definition of the mission and duration",
      "Availability and quotation",
      "Equipment preparation and briefing",
      "Hand-back and inspection",
    ],
    cta: { label: "Rent a drone", verb: "location" },
    image: serviceImages.location,
    apiValue: "Location",
    priority: "secondary",
  },
];

export const en: Dictionary = {
  locale: { tag: "en", htmlLang: "en", dir: "ltr", name: "English", short: "EN" },

  seo: {
    title:
      "FEL DRONE — Drone surveying, site inspection and drone maintenance | El Tarf, Algeria",
    description:
      "SARL FEL DRONE, El Tarf: drone surveying and photogrammetry, site inspection and progress monitoring, maintenance and diagnostics, sales and rental. Quoted per mission.",
  },

  nav: {
    aria: "Main navigation",
    mobileAria: "Mobile navigation",
    links: [
      { href: "/a-propos#expertise", label: "Expertise" },
      { href: "/services", label: "Services" },
      { href: "/#methode", label: "Method" },
      { href: "/#demonstration", label: "Demonstration" },
      { href: "/#equipement", label: "Capabilities" },
      { href: "/a-propos#securite", label: "Flight safety" },
      { href: "/a-propos", label: "About" },
      { href: "/contact#faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/guide", label: "Guide" },
      { href: "/reglementation", label: "Regulation" },
    ],
    /* Phase 3 — the main menu. An entry appears only when its page is live
       (`mainNav()` in src/data/site.ts); the other current entries (section
       anchors, FAQ, contact) stay in the footer. */
    main: {
      prestations: "Services",
      location: "Rental",
      boutique: "Shop",
      formation: "Training",
      support: "Support",
      about: "About",
    },
    cta: "Request a quote",
    skip: "Skip to main content",
    logoHome: "FEL DRONE — back to top of page",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
    languageAria: "Choose the site language",
    servicesMenu: "Drone services",
    // V13 — the persistent small-screen action dock (quote / call).
    dockAria: "Quick actions",
  },

  hero: {
    aria: "Introduction to FEL DRONE",
    proof: "Flights are supervised by a retired aviation executive.",
    titleTop: "Your site measured from the air,",
    titleBottom: "your plans in hand.",
    body: (c) =>
      `${c.legalName} in El Tarf: aerial drone surveys, from the flight plan to the deliverable.`,
    ctaPrimary: "Request a quote",
    ctaSecondary: "Explore our services",
    phoneLabel: "direct line",
    whatsapp: "WhatsApp",
    whatsappMessage: "Hello FEL DRONE — information request",
    figcaption: "Eight-step method, zero improvisation — pre-flight check on the ground.",
  },

  expertise: {
    eyebrow: "Expertise",
    title: "Two disciplines combined: air safety and modern engineering.",
    lede: "FEL DRONE combines an operational discipline inherited from aviation standards with a close command of embedded systems. That dual culture shapes how we sell, operate and maintain every drone: nothing is left to approximation.",
    principles: [
      {
        n: "01",
        title: "Aeronautical discipline",
        text: "Every mission is planned, briefed and supervised to aviation standards of rigour — ours and our clients'.",
      },
      {
        n: "02",
        title: "Embedded engineering",
        text: "Automation, embedded systems and digital tools developed in-house to make every operation reliable end to end.",
      },
      {
        n: "03",
        title: "Field precision",
        text: "From diagnostics to data hand-over, rigorous execution whatever the sector of application.",
      },
    ],
    figcaption:
      "The control station before every mission: checklist, briefing, collective review, no improvisation.",
  },

  services: {
    eyebrow: "Our services",
    title: "Seven service lines, three priorities — the rest on quotation.",
    /* C6 — thermography and agriculture are withdrawn (no thermal or
       multispectral sensor: see `OWNER_SENSOR_INPUTS`), so the catalogue
       lede names only the five services that can be ordered. */
    lede: "Surveying & photogrammetry, site monitoring & inspection, drone maintenance & diagnostics first. Sales and rental in support.",
    priorityBadge: "Priority",
    stepsToggle: "How does it work?",
    coverageLabel: (service) => `What ${service} covers`,
    list: services,
  },

  method: {
    eyebrow: "Our method",
    title: "Eight steps, zero improvisation",
    lede: "From the requirement to delivery — every mission follows the same framework, framed by a quotation, with no grey areas.",
    aria: "Eight-step methodology",
    steps: [
      {
        n: "01",
        title: "Requirement definition",
        desc: "Name, company, wilaya of the requirement, requested service, useful details — context first.",
      },
      {
        n: "02",
        title: "Study & feasibility",
        desc: "Verification of technical and regulatory feasibility, with no promise.",
      },
      {
        n: "03",
        title: "Quotation",
        desc: "The price depends on the mission, the deliverables and the access constraints.",
      },
      {
        n: "04",
        title: "Planning",
        desc: "Flight plan, authorisations, weather, briefing — eight steps, zero improvisation.",
      },
      {
        n: "05",
        title: "Field preparation",
        desc: "Equipment checklist, calibration, safety — pre-flight check on the ground.",
      },
      {
        n: "06",
        title: "Acquisition",
        desc: "Operated flight, strict supervision, traceability of every capture.",
      },
      {
        n: "07",
        title: "Processing & control",
        desc: "Data processing and quality checks.",
      },
      {
        n: "08",
        title: "Delivery & archiving",
        desc: "Delivery of the agreed deliverables, and archiving.",
      },
    ],
  },

  demonstration: {
    eyebrow: "Demonstration",
    title: "What does a deliverable look like?",
    badge: "Demo",
    disclaimer:
      "Demonstration example — not from a client mission.",
    projectsTitle: "Projects",
    projectsBadge: "Transparency",
    projectsText:
      "First projects to come. We present no client name, no project, no result, no testimonial and no statistic without a verifiable basis. This section will only be fed with real, authorised missions.",
    items: [
      {
        slug: "orthophoto",
        title: "Orthophoto",
        desc: "Demonstration example — not from a client mission. Georeferenced orthomosaic.",
        media: null,
      },
      {
        slug: "mnt",
        title: "DTM",
        desc: "Demonstration example — not from a client mission. Digital terrain model.",
        media: null,
      },
      {
        slug: "ndvi",
        title: "NDVI",
        desc: "Demonstration example — not from a client mission. Vegetation vigour map.",
        media: null,
      },
      {
        slug: "rapport",
        title: "Report",
        desc: "Demonstration example — not from a client mission. Observation report.",
        media: null,
      },
    ],
  },

  equipment: {
    eyebrow: "Equipment",
    groups: [
      {
        category: "Aircraft",
        items: [
          { label: "Professional multirotors", value: null },
          { label: "Flight time", value: null },
          { label: "Payload", value: null },
        ],
      },
      {
        category: "Sensors",
        items: [
          { label: "RGB / Photogrammetry", value: null },
          /* C6 — the owner answered no to `THERMAL_SENSOR` and
             `MULTISPECTRAL_SENSOR` (2026-12-30), so thermography and agriculture
             are not pending data, they are absent: the rows are deleted
             rather than left with a null value. This band is withheld
             anyway (C2) — deleting keeps it honest when it returns. */
        ],
      },
      {
        category: "Processing",
        items: [
          { label: "Orthophoto", value: null },
          { label: "DTM / Modelling", value: null },
          { label: "Deliverables", value: null },
        ],
      },
    ],
  },

  safety: {
    eyebrow: "Safety & operating standards",
    title: "Air safety is not an option. It is the foundation.",
    lede: "Our operations direction applies to every mission the same rigour as manned air operations: planning, verification, supervision. No flight is improvised.",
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
        label: "Systematic flight plan",
        detail: "No flight is engaged without a formalised plan and prior validation of the operating conditions.",
      },
      {
        n: "S.2",
        label: "Aeronautical supervision",
        detail: "The fleet is operated under aeronautical supervision: protocols, checklists and traceability on every sortie.",
      },
    ],
    figcaption:
      "Pre-flight check on the ground: the most important gesture is the one before take-off.",
  },

  leadership: {
    eyebrow: "Leadership",
    title: "Leadership & expertise",
    lede: "A tight governance structure, backed by aeronautical and technical expertise directly engaged in operations.",
    footnote: "The roles above reflect the functions exercised within the company.",
    members: [
      {
        name: "Yassine Fellah",
        initials: "YF",
        role: "SHAREHOLDER — DIRECTOR & MANAGER",
        note: "Legal and administrative officer of the company.",
      },
      {
        name: "Menouar Fellah",
        initials: "MF",
        role: "SHAREHOLDER — AVIATION & OPERATIONS ADVISER",
        note: "Aviation executive (retired) — reference point for flight supervision and safety culture.",
      },
      {
        name: "Amine Fellah",
        initials: "AF",
        role: "SHAREHOLDER — TECHNICAL & SYSTEMS MANAGER",
        note: "Computer science student.",
      },
    ],
  },

  faq: {
    eyebrow: "Frequently asked questions",
    title: "Straight answers, no jargon.",
    lede: "Rental, maintenance, inspections, quotations — the essentials, plainly stated. For anything else, a call answers better than a form.",
    askCta: "Ask a specific question",
    items: [
      {
        q: "Do you provide drone topographic surveys?",
        a: "Yes — surveying & photogrammetry: georeferenced orthophotos, DTM, plans according to the requirement. Every request is studied and quoted; pricing depends on the area, accessibility and expected deliverables.",
      },
      {
        q: "How does site monitoring work?",
        a: "Definition of the perimeter and points of attention, flight plan and access authorisations, photo/video acquisition, then a time-stamped progress report.",
      },
      {
        q: "Is the rental service for private individuals or companies?",
        a: "The fleet is made available for one-off missions under strict operational supervision — a framework designed for professional use. Describe your project: we assess feasibility and the suitable conditions.",
      },
      {
        q: "How long does a maintenance operation take?",
        a: "The duration depends on the nature of the intervention. The prior diagnostics allow us to communicate a lead time before any work.",
      },
      {
        q: "Do you operate throughout Algeria?",
        a: "Based in El Tarf, commune of Aïn El Assel. For projects outside the immediate area, indicate the wilaya of the requirement: we study the logistics and answer on feasibility.",
      },
      {
        q: "How do I request a quote?",
        a: "Form at the bottom of the page (name, phone, company, wilaya of the requirement, requested service, useful details) or a direct call. The more precise the context, the more accurate the quotation.",
      },
      // V13 — four additional entries, recomposed from content already
      // validated elsewhere (coverage points, the eight method steps, the form
      // fields). No new capability, lead time or permit is claimed.
      {
        q: "Which deliverables do I receive after a surveying mission?",
        a: "The deliverables agreed in the quotation: georeferenced orthophotos, a digital terrain model and plans according to the need. The exact content depends on the sensor used. Delivery includes archiving of the mission data.",
      },
      {
        q: "What information makes a quotation more accurate?",
        a: "The area and its surface, the expected deliverable, the deadline, site accessibility and access constraints. These are exactly the fields of the quote form: the more precise the context, the more accurate the pricing.",
      },
      {
        q: "How are site access and authorisations handled?",
        a: "The flight plan is formalised before every flight, with the regulatory checks, the site access authorisations, the weather and the briefing. No flight is started without that framing: the eight-step method applies to every mission.",
      },
      {
        q: "What happens after delivery?",
        a: "The agreed deliverables are handed over and the mission data is archived. Questions about the delivered outputs are answered on request; no follow-up is promised beyond what the quotation provides.",
      },
    ],
  },

  sectors: [
    { label: "Surveying", value: "Orthophoto, DTM, photogrammetry" },
    { label: "Construction", value: "Site monitoring, inspection" },
    { label: "Maintenance", value: "Diagnostics & calibration" },
    /* C6 — the NDVI line is withdrawn with agriculture: the company flies no
       multispectral sensor (`MULTISPECTRAL_SENSOR` = no). */
  ],

  /**
   * V13 — transparency band. FEL DRONE publishes no review, no rating, no logo
   * and no statistic, because none is verified and the project rules forbid
   * inventing them; the band therefore publishes the facts that CAN be checked
   * and states plainly what is deliberately absent. Registry values are not
   * duplicated here, and the Registre de Commerce number stays out of the
   * marketing flow — the band links to the legal notice instead.
   */
  credentials: {
    eyebrow: "Transparency",
    title: "What we publish — and what we refuse to claim.",
    lede: "No customer review, no rating, no logo, no statistic and no price is displayed unless it rests on a verifiable basis. Instead: the facts that can be checked — legal identity, declared activities, real contact details, published method.",
    ledePartial: "Some references are published below; everything else stays absent until it rests on a verifiable basis. The checkable facts remain published: legal identity, declared activities, real contact details, published method.",
    factsTitle: "Verifiable facts",
    publishTitle: "Published, because it can be verified",
    publish: [
      "Legal identity and registered office — in the legal notice, at the bottom of the page",
      "The declared activities of the company, as registered",
      "Real contact details: phone line, email, WhatsApp and the Plus Code of the office",
      "The eight-step method and the detailed workflow of every service",
    ],
    refuseTitle: "Not published, for lack of a verifiable basis",
    refuse: {
      reviews: "Customer reviews and ratings — no published collection to date",
      logos: "Customer or partner logos — no usage agreement",
      stats: "Statistics, volumes, years in activity or success rates",
      prices: "Displayed prices — pricing depends on the mission studied",
      fleet: "Fleet and sensor specifications — no model, flight time or accuracy published without verified data",
      certifications: "Certifications or approvals that have not been issued to the company",
    },
    afterTitle: "After the mission",
    after: [
      "Hand-over of the deliverables agreed in the quotation",
      "Archiving of the mission data",
      "Answers to questions about the delivered outputs, on request",
    ],
    legalCta: "Read the legal notice",
    note: "This section promises no result: it describes what is published and what is not. New information is added only once it is verified.",
  },

  /**
   * V13 — assisted selection. Two questions, one orientation among the SEVEN
   * existing poles (the mapping lives in `src/data/finder.ts`, never in the
   * copy). The result pre-fills the quote request with the canonical French
   * `apiValue`, so the API contract is untouched, and it is labelled indicative
   * because the feasibility study still happens per request.
   */
  finder: {
    eyebrow: "Assistant",
    title: "Which service for which need?",
    lede: "Two questions, one orientation. The assistant does not replace the study: it points to the pole closest to the need and pre-fills the quote request.",
    aria: "Service selection assistant",
    questionNeed: "What is your main need?",
    questionContext: "Who is this need for?",
    stepLabel: (n, total) => `Question ${n} of ${total}`,
    pickHint: "Choose an answer",
    needs: [
      { id: "relever", label: "Measure or survey a site", hint: "Orthophoto, digital model, plan" },
      { id: "chantier", label: "Monitor a construction site", hint: "Progress, visual inspection, dated images" },
      { id: "installation", label: "Inspect an installation", hint: "Thermal contrasts, difficult access" },
      { id: "atelier", label: "Service or repair a drone", hint: "Diagnostics, intervention, calibration" },
      { id: "cultures", label: "Observe agricultural plots", hint: "Vegetation imaging, visual monitoring" },
      { id: "acheter", label: "Buy equipment", hint: "Drone and accessories, chosen for the use case" },
      { id: "louer", label: "Rent a drone for a mission", hint: "One-off availability, supervised" },
    ],
    contexts: [
      { id: "company", label: "A company" },
      { id: "institution", label: "A public body or local authority" },
      { id: "individual", label: "A private individual" },
      { id: "undecided", label: "Not decided yet" },
    ],
    resultTitle: "Recommended pole",
    resultBody:
      "Indicative orientation — technical and regulatory feasibility is still studied for every request.",
    contextNote: {
      company:
        "For a need carried by a company, give the registered name and the wilaya: the study covers site access and the expected deliverables.",
      institution:
        "For a public body or a local authority, state the requesting department and the framework of the need: the quotation is prepared on study.",
      individual:
        "For a private individual, the request is studied the same way: describe the area and the intended use, and the answer addresses feasibility.",
      undecided:
        "With no context given, the request is sent as it stands: the useful questions are asked before any pricing.",
    },
    alsoTitle: "Worth considering too",
    resetCta: "Start again",
  },

  place: {
    addressLine1: "Cité 150 Logements B",
    addressLine2: "Commune of Aïn El Assel, El Tarf Province",
    country: "Algeria",
    city: "El Tarf",
    placeName: "Aïn El Assel",
    seatLine: "Cité 150 Logements B, Commune of Aïn El Assel, El Tarf Province, Algeria",
  },

  contact: {
    eyebrow: "Contact & quotations",
    title: "Let's talk about your project.",
    lede: "Quotes on study, according to the mission.",
    plusCode: (code) => `Plus Code ${code} — Aïn El Assel`,
    whatsappNote: "Pre-filled message according to service and wilaya",
    whatsappMessage: (service, wilaya) =>
      `Hello FEL DRONE — ${service ? `request for ${service}` : "information request"}${wilaya ? ` — wilaya ${wilaya}` : ""}`,
    mapTitle: "FEL DRONE location — Q9JM+542, Aïn El Assel, El Tarf Province, Algeria",
    form: {
      name: "Name",
      namePlaceholder: "First and last name",
      phone: "Phone",
      phonePlaceholder: "+213 …",
      phoneHint: "Country code +213.",
      company: "Company",
      companyPlaceholder: "Company (optional)",
      wilaya: "Wilaya of the requirement",
      wilayaPlaceholder: "E.g. El Tarf, Annaba…",
      email: "Email (optional)",
      emailPlaceholder: "you@example.dz",
      service: "Requested service",
      servicePlaceholder: "Choose a service…",
      message: "Useful details",
      messagePlaceholder:
        "Exact location, desired period, area, expected deliverables — what allows an accurate quotation.",
      honeypot: "Do not fill in",
      required: "Fields marked",
      submit: "Send my request",
      submitting: "Sending…",
      footnote:
        "are required. Your request is recorded and used only to answer you.",
      options: [
        { value: "Topographie & photogrammétrie", label: "Surveying & photogrammetry" },
        { value: "Suivi & inspection de chantier", label: "Site monitoring & inspection" },
        { value: "Maintenance & diagnostic drone", label: "Drone maintenance & diagnostics" },
        { value: "Thermographie", label: "Thermal imaging" },
        { value: "Agriculture", label: "Agriculture" },
        { value: "Vente", label: "Equipment sales" },
        { value: "Location", label: "Equipment rental" },
        { value: "Autre", label: "Other" },
      ],
      // V13 — wilaya quick-fill. Optional chips only: the field stays free
      // text, the payload is unchanged, and `value` keeps the canonical Latin
      // spelling in every language (same principle as `apiValue`). The list is
      // geography, not a coverage promise — the note says so.
      wilayaQuick: {
        label: "Quick fill",
        note: "Optional selection — feasibility is studied for every request, whatever the wilaya given.",
        suggestions: [
          { label: "El Tarf", value: "El Tarf" },
          { label: "Annaba", value: "Annaba" },
          { label: "Guelma", value: "Guelma" },
          { label: "Souk Ahras", value: "Souk Ahras" },
          { label: "Skikda", value: "Skikda" },
          { label: "Constantine", value: "Constantine" },
          { label: "Sétif", value: "Sétif" },
          { label: "Algiers", value: "Alger" },
        ],
      },
      reassure:
        "Answer by phone or by email — the request is used only to answer you.",
      errors: {
        nameRequired: "Please give your name.",
        nameLength: "Between 2 and 80 characters.",
        phoneRequired: "A number lets us call you back.",
        phoneInvalid: "Invalid number — e.g. +213 6 61 61 33 99.",
        emailInvalid: "Invalid email format.",
        companyLength: "120 characters maximum.",
        wilayaRequired: "Indicate the wilaya of the requirement.",
        wilayaLength: "Between 2 and 80 characters.",
        serviceRequired: "Select a service.",
        messageRequired: "Describe your requirement — a few useful details.",
        messageShort: "A few more words (15 characters minimum).",
        messageLong: "3,000 characters maximum.",
        rateLimited: "Too many recent submissions — try again in a minute.",
      },
      mailto: {
        subject: (service, name) => `Request ${service || "for information"} — ${name || "(FEL DRONE website)"}`,
        fallbackService: "for information",
        fallbackName: "(FEL DRONE website)",
        name: "Name",
        phone: "Phone",
        company: "Company",
        wilaya: "Wilaya of the requirement",
        email: "Email",
        service: "Requested service",
        message: "Useful details",
      },
      success: {
        title: "Request recorded",
        reference: "ref.",
        body: "Your request is recorded. We reply by phone or e-mail. Urgent need? Call",
        again: "Send another request",
      },
      errorSend: "Sending failed — server not confirmed. Try again or call",
      offlineTitle: "Form temporarily unavailable — nothing was sent.",
      offlineBody: (phone) => `Your message is ready: send it by pre-filled email or call ${phone}.`,
      offlineEmail: "Send by email",
      retry: "Try again",
    },
  },

  legal: {
    heading: "Legal notice",
    denomination: "Company name",
    legalForm: "Legal form",
    legalFormValue: "Limited Liability Company (SARL)",
    rc: "Trade register (Registre de Commerce)",
    rcPrefix: "No.",
    seat: "Registered office",
    gerant: "Manager",
    contact: "Contact",
    activities: "Declared activities",
    activitiesJoin: "and",
    activitiesList: [
      "Wholesale and retail trade in drones and accessories",
      "Rental of remotely piloted aircraft",
      "Maintenance, diagnostics and calibration",
      /* C6 — the two services withdrawn from the offer (thermography,
         agriculture) stay in the declared activities: this list reproduces what
         the company declared to the trade register, not what it offers today.
         Dropping it here would invent a legal fact. */
      "Drone service operations — surveying & photogrammetry, site monitoring & inspection, thermal imaging, agriculture",
    ],

    /* Phase 10 — the legal documents. No text has been supplied: all four stay
       invisible (no route, no link, no sitemap entry). No clause is written here. */
    documents: {
      terms: { title: "Terms of use", lede: "The text has not been supplied yet." },
      sale: { title: "Terms of sale", lede: "The text has not been supplied yet." },
      rental: { title: "Rental conditions", lede: "The text has not been supplied yet." },
      withdrawal: { title: "Withdraw from the contract", lede: "The form is not published yet." },
    },
    updatedLabel: (date) => `Version of ${date}`,
    pdfLabel: "Download the document (PDF)",
    notSupplied: "This document is not published: its text has not been supplied.",
    cookies: {
      title: "What your browser keeps",
      lede: "An inventory that can be checked in the code: every line names a key the site really writes.",
      storageTitle: "Stored keys",
      storage: {
        locale: "The chosen language (French, English or Arabic), so it is not asked again on every visit.",
        session: "Your account session (access token), only when client accounts are enabled.",
        wizardDraft: "The quote assistant's draft, so an answer in progress is not lost. The password is never written to it.",
        announcement: "The fact that the announcement band was closed, so it does not come back during the visit.",
        pendingService: "The service pre-selected between the click and the form opening.",
        redirect: "The address to return to after a URL replacement (a withdrawn service or page).",
        adminToken: "The private register's token, on /admin only, for the length of the session.",
      },
      scopes: {
        localStorage: "kept from one visit to the next",
        sessionStorage: "cleared when the tab closes",
      },
      columns: { key: "Key", scope: "Scope", purpose: "What it is for" },
      thirdPartyTitle: "Third parties the browser contacts",
      thirdParties: {
        images: "The illustration photographs are served by this CDN. No form value is sent to it.",
        fonts: "The site's two typefaces are served by these hosts. No form data is sent to them.",
      },
      noCookie: "The site sets no cookie: there is therefore no consent banner, and none is shown.",
      noTracker: "No analytics, no advertising network and no social widget is loaded.",
      howToTitle: "Taking it back",
      howTo: "These keys can be deleted from the browser's own settings (site data). Deleting the language key resets the language choice; deleting the session key signs the account out.",
    },
    withdrawal: {
      title: "Withdraw from the contract",
      lede: "Give the reference of the request concerned: we process it and confirm the withdrawal.",
      referenceLabel: "Request reference",
      referencePlaceholder: "e.g. 4A9F1C22",
      messageLabel: "Detail (optional)",
      submit: "Send the withdrawal",
      submitting: "Sending…",
      sentTitle: "Withdrawal sent",
      sentBody: "We process the request and come back to you at the address you left.",
      sentReference: (reference) => `Reference: ${reference}`,
      errors: {
        reference: "Give the reference of the request.",
        message: "The message could not be read.",
        send: "The send did not go through. Try again or write to contact.feldrone@gmail.com.",
        rateLimited: "Too many recent submissions — try again in a minute.",
      },
    },
  },

  footer: {
    tagline:
      "Sales, rental, maintenance and drone services. Aeronautical rigour, technological precision.",
    sitemap: "Site map",
    legalLink: "Legal notice",
    contactTitle: "Contact details",
    rights: "All rights reserved.",
    backToTop: "Back to top",
    columns: { prestations: "Services", location: "Rental", company: "Company", legal: "Legal information" },
    socialTitle: "Networks",
    reviewLinkLabel: "See the reviews",
    /* No guarantee wording was supplied: no band. A promise the company did not
       write is not displayed. */
    guarantee: null,
    legalLinks: { data: "Personal data", cookies: "Cookies and storage" },
  },

  /**
   * V12 — page copy for the real routes. English stays factual B2B: no client,
   * no figure, no certification, no coverage claim, nothing the French copy
   * does not already support.
   */
  routes: {
    common: {
      home: "Home",
      services: "Services",
      detailCta: "View the service",
      quoteCta: "Request a quote",
      contactCta: "Contact us",
      phoneCta: "Call",
      breadcrumb: "Breadcrumb",
      coverageTitle: "What this service covers",
      stepsTitle: "How a mission runs",
      ctaTitle: "Tell us what you need",
      ctaBody:
        "Describe the area, the deliverable you expect and the timeline — we answer with a proposed approach. Quoted per mission, priced on study.",
      relatedTitle: "Other services",
      backHome: "Back to home",
      // V13 — service detail page: at-a-glance sheet, recomposed from content
      // that is already validated (tag, priority, coverage points, steps).
      sheetTitle: "Service sheet",
      sheetPole: "Pole",
      sheetPriority: "Priority",
      sheetCoverage: "Coverage points",
      sheetSteps: "Workflow steps",
      faqCta: "Read the frequently asked questions",
    },

    services: {
      meta: {
        title: "Drone services — surveying, inspection, maintenance",
        description:
          "FEL DRONE drone services: surveying and photogrammetry, site inspection and progress monitoring, maintenance and diagnostics, sales and rental. Quoted per mission.",
      },
      eyebrow: "Services",
      title: "Drone services",
      lede:
        "Seven service lines, three of them priority — surveying and photogrammetry, site inspection and progress monitoring, maintenance and diagnostics. Every job follows the same method: scoping, flight plan, controlled acquisition, processing and hand-over.",
      note: "Quoted per mission — pricing depends on the area, the scope and the deliverable.",
    },

    service: {
      topographie: {
        label: "Surveying & photogrammetry",
        meta: {
          title: "Drone surveying & photogrammetry — El Tarf",
          description:
            "Drone aerial surveys: georeferenced orthophotos, digital terrain models and survey drawings. Quoted per mission, deliverable agreed before the flight.",
        },
        eyebrow: "Aerial survey",
        lede:
          "Our priority service line: turning an area into usable data — orthophoto, digital model, drawing — with the deliverable agreed before anyone flies.",
      },
      inspection: {
        label: "Site inspection & progress monitoring",
        meta: {
          title: "Drone site inspection & progress monitoring — El Tarf",
          description:
            "Drone inspection and construction monitoring: dated visual documentation, progress tracking and repeated surveys of a site. Quoted per mission.",
        },
        eyebrow: "Site monitoring",
        lede:
          "Document a site and its progress without scaffolding or a cherry picker: scheduled flights, dated imagery and a comparison between two passes.",
      },
      thermographie: {
        label: "Thermography",
        meta: {
          title: "Drone thermography — thermal inspection | FEL DRONE",
          description:
            "Drone thermal inspection: showing temperature contrasts on buildings and installations as part of a diagnostic. Quoted per mission.",
        },
        eyebrow: "Thermal inspection",
        lede:
          "A thermal camera carried by drone to reveal temperature contrasts where access is difficult — interpretation remains diagnostic work, scoped case by case.",
      },
      agriculture: {
        label: "Agriculture",
        meta: {
          title: "Agriculture — drone aerial observation | FEL DRONE",
          description:
            "Drone aerial observation of farmland: vegetation imagery and visual monitoring of crop condition. Quoted per mission, depending on the plot.",
        },
        eyebrow: "Aerial observation",
        lede:
          "Fly a plot and bring back a usable picture of its condition — observation, visual monitoring and vegetation imagery, with no yield promise attached.",
      },
      maintenance: {
        label: "Maintenance & diagnostics",
        meta: {
          title: "Drone maintenance & diagnostics — FEL DRONE workshop",
          description:
            "Drone maintenance and diagnostics: servicing, inspection and technical intervention in the workshop, for private owners and professionals. Quoted per mission.",
        },
        eyebrow: "Workshop",
        lede:
          "The service line that keeps everything else flying: servicing, diagnostics and technical intervention on drones, checked with the same rigour as a pre-flight inspection.",
      },
      "vente-location": {
        label: "Sales & rental",
        meta: {
          title: "Drone sales & rental — FEL DRONE, El Tarf",
          description:
            "Drone and accessory sales, remote aircraft rental and related services in El Tarf. Quoted per mission, depending on what the project needs.",
        },
        eyebrow: "Sales & rental",
        lede:
          "Two commercial lines on one page: drones and accessories for sale, remote aircraft for rent. No catalogue and no published prices — requirements come first.",
      },
    },

    devis: {
      meta: {
        title: "Request a quote — drone service",
        description:
          "FEL DRONE quote request: describe the area, the deliverable and the timeline. Secure form, reply by phone or e-mail, priced on study.",
      },
      eyebrow: "Quote",
      title: "Request a quote",
      lede:
        "One form, one place. Give us the area, the service and what you need: the request is written to our register and we come back with a proposed approach.",
      processTitle: "What happens next",
      process: [
        { title: "Your request is recorded", body: "The form writes it to our register and returns a reference." },
        { title: "We scope the mission", body: "Area, expected deliverable, access and flight constraints." },
        { title: "We get back to you", body: "A reply by phone or e-mail, then a quote priced on study." },
      ],
      asideTitle: "Need a quick answer?",
      asideBody:
        "The phone is still the fastest way to scope a mission, especially when the area or the deadline needs an immediate answer.",
      asideNote:
        "If the form is unavailable it says so at once and offers e-mail, WhatsApp and the phone instead — no request is left hanging.",
      backToServices: "Review the services",
    },

    contact: {
      meta: {
        title: "Contact — SARL FEL DRONE, Aïn El Assel (El Tarf)",
        description:
          "Contact FEL DRONE: phone, e-mail and WhatsApp. Registered office at Cité 150 Logements B, Aïn El Assel, El Tarf, Algeria. Online quote request.",
      },
      eyebrow: "Contact",
      title: "Contact us",
      lede:
        "A question, an area to fly, a drone that needs servicing: the details below are the company's own. For a priced mission, the quote form is faster.",
      channelsTitle: "Company details",
      quoteTitle: "Quote request",
      quoteBody:
        "The form records your request in our register and returns a reference. Nothing is committed at this stage: we study the mission before quoting.",
      formTitle: "Quote form",
    },

    about: {
      meta: {
        title: "About — SARL FEL DRONE, El Tarf",
        description:
          "SARL FEL DRONE: an Algerian company working with drones — surveying, site inspection, maintenance and diagnostics. Management and legal information.",
      },
      eyebrow: "About",
      title: "The FEL DRONE company",
      lede:
        "A limited liability company based in Aïn El Assel, El Tarf, built around three lines: drone services, a maintenance workshop and remote aircraft sales.",
      companyTitle: "What we do",
      companyBody:
        "FEL DRONE carries out drone surveys and inspections, services and diagnoses remote aircraft, and supplies drones and accessories for sale or rental. Every mission follows the same eight-step method: scoping, flight plan, checks, acquisition, processing, control, hand-over and review.",
      factsTitle: "Legal information",
      ctaTitle: "Work with us",
      ctaBody:
        "Describe your area or your requirement: we answer with a proposed approach, then a quote priced on study.",
    },

    prestations: {
      meta: { title: "Services by sector — FEL DRONE", description: "Drone services listed by sector, from the request to the deliverables." },
      eyebrow: "Services",
      title: "Services by sector",
      lede: "Choose your sector: every service opens a pre-filled request.",
      sectorsTitle: "Sectors",
      pricesTitle: "Prices",
      pricesFrom: "From",
      currency: "DA",
      coverageTitle: "Near you",
      coverageLede: "The wilayas where the company operates.",
      coverageLink: "See the coverage",
      other: "Something else",
    },
    prestation: {
      metaDescription: (sector) => `Drone services for ${sector}: deliverables and quote request.`,
      order: "Order now",
      featuredTitle: "Highlighted",
      allTitle: "All services",
      sectorsAria: "Change sector",
      backToAll: "All services",
      questionTitle: "A question?",
      questionCta: "Write to us",
    },
    guide: {
      meta: { title: "How it works — FEL DRONE", description: "Three steps, from booking to the hand-over of the images, and the mission types." },
      eyebrow: "Guide",
      title: "How it works",
      lede: "Three steps, from your booking to the hand-over of the images.",
      stepsTitle: "The three steps",
      steps: [
        { title: "You book", body: "You describe the mission and state the timing you need." },
        { title: "The mission is carried out", body: "The flight is prepared, then carried out following the published method." },
        { title: "The images are handed over", body: "The deliverables agreed in the quote are handed over." },
      ],
      gridTitle: "By mission type",
      types: {
        entreprise: "Company",
        institutionnel: "Institutional",
        immobilier: "Real estate",
        evenements: "Events",
        mariage: "Wedding",
        tourisme: "Tourism",
        agriculture: "Agriculture",
      },
      order: "Order now",
    },
    zone: {
      metaDescription: (wilaya) => `Drone operations in the wilaya of ${wilaya}.`,
      titleFor: (wilaya) => `Drone services in ${wilaya}`,
      ledeFor: (wilaya) => `Drone services in the wilaya of ${wilaya}: the request states the location and the timing.`,
      servicesTitle: "Available services",
      questionTitle: "A question?",
      questionCta: "Write to us",
      backToCoverage: "All wilayas",
    },
    regulation: {
      meta: {
        title: "Drone regulation in Algeria — FEL DRONE",
        description: "The framework applying to drones: Official Journal no. 72 of 30 October 2025, certificate of conformity, authorisation and approval.",
      },
      eyebrow: "Regulation",
      title: "The framework applying to drones.",
      lede: "Three facts, as published. Nothing else is asserted on this page.",
    },
    training: {
      meta: { title: "Drone training — FEL DRONE", description: "Drone piloting and application training." },
      eyebrow: "Training",
      title: "Train on drones.",
      lede: "Each course states only what is established.",
    },
    data: {
      eyebrow: "Company",
      meta: { title: "Personal data — FEL DRONE", description: "What the site actually collects, why, and how to ask for deletion. No trackers." },
      title: "Personal data",
      lede: "This page describes only what the site actually collects.",
      collectedTitle: "Data we collect",
      collected: [
        "Name, phone and, if you provide them, e-mail and company: sent by the request forms.",
        "Wilaya and mission location, service or request type, project description, chosen budget bracket.",
        "A request reference and a date, generated by the server when the record is stored.",
      ],
      purposeTitle: "Purpose",
      purpose: "Answer your request, follow it up, and call you back if you ask. No other use.",
      providersTitle: "Providers",
      providers: [
        "Vercel — hosting for the site and the API functions.",
        "Upstash (Redis) — request storage, when the keys are configured.",
        "Resend — notification e-mails, when the keys are configured.",
        "Supabase — client accounts, only if the keys are enabled.",
      ],
      deletionTitle: "Deletion",
      deletion: "Write to contact.feldrone@gmail.com with your request reference: we delete the record.",
      storageTitle: "What your browser keeps",
      lawTitle: "Applicable law",
      law: "Law n° 18-07 on the protection of natural persons in the processing of personal data, as amended by law n° 25-11.",
    },
    admin: {
      meta: { title: "Request tracking — FEL DRONE", description: "Private register of the requests the site received. Token access, page not indexed." },
      title: "Request tracking",
      lede: "Private register of the requests sent through the site. This page is linked from nowhere and indexed by no search engine.",
      tokenLabel: "Administration token",
      tokenHint: "Value of ADMIN_TOKEN in the Vercel project. The token stays in this tab (session storage) and is sent only to /api/quote-requests.",
      tokenPlaceholder: "ADMIN_TOKEN",
      connect: "Open the register",
      disconnect: "Sign out",
      loading: "Loading the register…",
      retry: "Try again",
      unauthorized: "Token refused. Check ADMIN_TOKEN (32 characters minimum).",
      rateLimited: "Too many authentication attempts. Try again in 15 minutes.",
      unavailable: "Register temporarily unavailable: the storage is not answering. Nothing is shown.",
      networkError: "The server did not answer. Check the connection, or the local API in development.",
      count: (n) => `${n} request${n === 1 ? "" : "s"}`,
      empty: "No request matches these filters.",
      searchLabel: "Search",
      searchPlaceholder: "Name, phone, reference, service…",
      filterType: "Type",
      filterStatus: "Status",
      allTypes: "All types",
      allStatuses: "All statuses",
      types: {
        quote: "Quote", callback: "Callback", support: "Support", rental: "Rental", purchase: "Purchase",
        training: "Training", pilot: "Pilot application", job: "Application", notify: "Notify me", withdrawal: "Withdrawal",
      },
      statuses: { new: "New", in_review: "In review", scheduled: "Scheduled", done: "Done", archived: "Archived" },
      exportCsv: "Export as CSV",
      exportNote: "Cells starting with =, +, - or @ are neutralised: no formula runs when the file is opened.",
      columns: { date: "Date", type: "Type", contact: "Contact", need: "Request", status: "Status" },
      detailTitle: "Request detail",
      close: "Close",
      open: "Open",
      statusLabel: "Change status",
      statusSaved: "Status saved.",
      statusError: "The status could not be saved.",
      fields: {
        id: "Reference", createdAt: "Received", updatedAt: "Updated", type: "Type", status: "Status",
        name: "Name", phone: "Phone", email: "E-mail", company: "Company", wilaya: "Wilaya",
        service: "Service", message: "Message", projectName: "Project name", prestation: "Service requested", location: "Location",
        timing: "Timing", budget: "Budget", clientType: "Profile", taxId: "Tax ID / RC", slot: "Callback slot",
        startDate: "Start date", duration: "Duration", training: "Training", headcount: "Headcount", trainingMode: "Training venue",
        trainingStart: "Training start", reference: "Related request",
      },
    },
    login: {
      meta: {
        title: "Sign in — FEL DRONE",
        description: "Sign in to your client space: your requests, their reference, type and status.",
      },
      eyebrow: "Account",
      title: "Sign in.",
      lede: "Find your requests and your rentals, with their reference and status.",
    },
    forgot: {
      meta: {
        title: "Forgotten password — FEL DRONE",
        description: "Receive a reset link for your client account.",
      },
      eyebrow: "Account",
      title: "Forgotten password.",
      lede: "A reset link is sent to the account's address.",
    },
    reset: {
      meta: {
        title: "New password — FEL DRONE",
        description: "Choose a new password for your client account.",
      },
      eyebrow: "Account",
      title: "New password.",
      lede: "Eight characters minimum, as when the account was created.",
    },
    account: {
      meta: {
        title: "My space — FEL DRONE",
        description: "Your requests and your rentals: reference, date, type and status.",
      },
      eyebrow: "My space",
      title: "My space.",
      lede: "Your requests and your rentals, exactly as they are recorded.",
    },

    join: {
      meta: {
        title: "Join the pilot network — FEL DRONE",
        description: "Drone pilots: leave your profile (drone, authorisations, experience, wilaya). No mission is promised.",
      },
      eyebrow: "Pilot network",
      title: "Join the network.",
      lede: "A profile, not a promise: we come back to you when a mission matches.",
    },
    jobs: {
      meta: {
        title: "Careers — FEL DRONE",
        description: "Open positions and spontaneous application. No offer is published while none exists.",
      },
      eyebrow: "Careers",
      title: "Working at FEL DRONE.",
      lede: "The open positions, and the spontaneous application when there are none.",
    },
    blog: {
      meta: {
        title: "Blog — FEL DRONE",
        description: "Technical articles, regulation notes and site reports.",
      },
      eyebrow: "Blog",
      title: "The blog.",
      lede: "Articles that are written and translated — none is invented.",
    },
    post: {
      meta: { title: "Article — FEL DRONE", description: "An article from the FEL DRONE blog." },
      eyebrow: "Article",
      title: "Article.",
      lede: "The text of the article, as written.",
    },
    cookies: {
      meta: {
        title: "Cookies and storage — FEL DRONE",
        description: "What the browser really keeps: the keys used, their scope, and the absence of cookies and trackers.",
      },
      eyebrow: "Cookies",
      title: "Cookies and storage.",
      lede: "No cookie, no tracker: here is what the browser keeps, key by key.",
    },
    legal: {
      meta: {
        title: "Legal document — FEL DRONE",
        description: "A legal document of the company, published as supplied.",
      },
      eyebrow: "Legal information",
      title: "Document.",
      lede: "The text the company supplied, with no clause added.",
    },

    notFound: {
      meta: {
        title: "Page not found",
        description: "This address does not match any page on the FEL DRONE site.",
      },
      code: "Error 404",
      title: "This page does not exist",
      body:
        "The address may have moved, or the link that brought you here is incomplete. The services, the quote form and the contact details are one click away.",
      homeCta: "Back to home",
      servicesCta: "View the services",
    },
  },

  wizard: {
    title: "Request a quote",
    close: "Close",
    step: (n, total) => `Step ${n} of ${total}`,
    next: "Next", back: "Back", cancel: "Cancel", submit: "Send my request",
    t1: "Give your project a name",
    t2: "Where is the mission?",
    t3: "When do you want the mission?",
    t4: "Describe your project",
    t5: "What is your budget?",
    t6: "Your email",
    t7: "Choose a password",
    t8: "Your details",
    serviceLabel: "Service", serviceErr: "Choose a service.",
    projectNamePh: "e.g. Block B survey",
    projectNameErr: "Project name required (256 characters max).",
    place: "Precise location",
    placePh: "Address, site, commune…",
    placeErr: "Location too long (512 characters max).",
    placeMaint: "Where is the drone right now?",
    timingPh: "e.g. the week of 12 January",
    timingErr: "Timing required (256 characters max).",
    descPh: "Goal, surfaces, access constraints…",
    descErr: "Description must be 15 to 2000 characters.",
    descMaint: "Drone model and observed fault",
    counter: (n, max) => `${n} / ${max} characters`,
    budgetErr: "Choose a bracket.",
    budgets: { moins30k: "Under 30,000 DA", k30_60: "30,000 to 60,000 DA", k60_150: "60,000 to 150,000 DA", plus150k: "Over 150,000 DA", unknown: "Not sure yet" },
    emailPh: "name@example.com",
    emailErr: "Invalid email format.",
    emailRequired: "Email required.",
    password: "Password",
    passwordHint: "8 characters minimum.",
    passwordErr: "8 characters minimum.",
    clientType: "You are",
    particulier: "Individual",
    entreprise: "Company",
    company: "Company name",
    companyPh: "Legal name",
    companyErr: "Company name required (120 characters max).",
    taxId: "NIF or RC",
    taxIdPh: "Optional",
    firstName: "First name",
    lastName: "Last name",
    nameErr: "First and last name required (80 characters max).",
    phone: "Phone",
    phonePh: "+213 …",
    phoneErr: "Invalid phone number.",
    wilayaErr: "Wilaya required.",
    consent: "I accept that my information is used to process my request.",
    consentLink: "Personal data",
    consentError: "Acceptance required.",
    recapTitle: "Summary",
    recapEdit: "Edit",
    successTitle: "Request sent",
    successRef: (r) => `Reference: ${r}`,
    successClose: "Close",
    errorTitle: "Could not send",
    errorBody: "Your request was not recorded. Use one of the fallbacks below — nothing is sent on your behalf.",
    rateLimited: "Too many recent submissions — try again in a minute.",
    fallbackEmail: "Write an email",
    fallbackWhatsapp: "WhatsApp",
    draftNote: "Draft restored.",
    callback: { title: "Request a call", slot: "Time window", matin: "Morning", apresMidi: "Afternoon", service: "Service (optional)", submit: "Request a call", success: "Call requested.", slotErr: "Choose a time window." },
  },
  /* Phase 3 — company-supplied social proof and announcements. Everything is
     null or empty until the owner provides it: `src/data/site.ts` derives what
     may render, and an empty array removes the whole block. */
  site: {
    announcement: null,
    announcementClose: "Close the announcement",
    logosTitle: "Clients",
    logos: [],
    reviewsTitle: "Reviews",
    reviews: [],
    googleRating: null,
    certification: null,
  },

  /* Phase 3 — "What do you need?". Each tile opens the wizard or leads to a
     page that is really live; the one-liners restate published facts (declared
     activities, the maintenance workshop, the catalogue). */
  intent: {
    title: "What do you need?",
    aria: "Choose a path",
    tiles: {
      service: { title: "Have a service carried out", line: "Surveying, site monitoring, maintenance — a request in a few steps." },
      rental: { title: "Rent a drone", line: "Remotely piloted aircraft rental, a declared activity." },
      purchase: { title: "Buy equipment", line: "Drones and accessories, order on request." },
      maintenance: { title: "Have my drone repaired or serviced", line: "Diagnosis, repair and calibration in the workshop." },
      training: { title: "Get trained", line: "Drone piloting training." },
    },
    call: "Phone",
    write: "Write to us",
  },

  /* Phase 3 — trust bar: facts already published elsewhere on the site (legal
     notice, method, "after the mission", contact details), without repeating
     the opening (seat in El Tarf, supervised flights, eight steps). */
  trust: {
    aria: "Markers",
    items: [
      { term: "Registered company", value: "LLC — activities declared to the commercial register" },
      { term: "Quote before the mission", value: "The price depends on the mission, the deliverables and the access constraints" },
      { term: "After the mission", value: "Hand-over of the deliverables agreed in the quote, and archiving of the data" },
      { term: "Published contact details", value: "Real phone line, e-mail and WhatsApp" },
    ],
    ratingLabel: "Google rating",
    ratingCount: (n) => `${n} review${n === 1 ? "" : "s"}`,
    certificationLabel: "Certification",
  },

  /* Phase 3 — the two offers named by the owner. `service` is the canonical
     `apiValue` the wizard pre-selects on step 1: photos / 3D model / plans =
     photogrammetry, inspection / volumes = site monitoring. The visitor can
     still change the service on that same step. */
  offers: {
    title: "Offers",
    aria: "Two detailed offers",
    expressCta: "Express quote",
    callbackCta: "Be called back",
    items: [
      {
        id: "batiment",
        title: "Building inspection",
        deliverables: ["Photos", "3D model", "Plans"],
        service: "Topographie & photogrammétrie",
      },
      {
        id: "terrain",
        title: "Field monitoring",
        deliverables: ["Inspection", "Volume measurement"],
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
      "construction-btp": { name: "Construction and building", lede: "Drone services for buildings and public works." },
      "mines-carrieres": { name: "Mines and quarries", lede: "Drone services for mines and quarries." },
      "immobilier": { name: "Real estate", lede: "Drone services for real estate." },
      "audiovisuel-medias": { name: "Film and media", lede: "Drone services for film and media." },
      "agriculture-viticulture": { name: "Agriculture and viticulture", lede: "Drone services for agriculture and viticulture." },
      "industrie-logistique": { name: "Industry and logistics", lede: "Drone services for industry and logistics." },
    },
    categories: {
      "architecture-urbanisme": "Architecture and urban planning",
      "chantier": "Site",
      "inspection-technique": "Technical inspection",
      "dommages-assurance": "Damage and insurance",
    },
    items: {
      "archi-illustration-3d": "3D illustration on a real image",
      "archi-mnt-mns": "Digital terrain and surface model",
      "archi-orthophotos": "Orthophotos",
      "archi-panoramas-360": "360° panoramas",
      "archi-photogrammetrie": "Photogrammetry",
      "archi-reconnaissance-terrain": "Site reconnaissance",
      "archi-modelisation-3d": "3D modelling",
      "archi-video-projet": "Project video",
      "archi-visite-virtuelle": "Virtual tour",
      "chantier-suivi": "Site monitoring",
      "chantier-releve-3d": "3D survey",
      "chantier-mesure-surfaces-volumes": "Surface and volume measurement",
      "chantier-panoramas-360": "360° panoramas",
      "chantier-timelapse": "Timelapse",
      "insp-toiture": "Roof inspection",
      "insp-zones-difficiles": "Hard-to-reach areas",
      "insp-panneaux-solaires": "Solar panels",
      "insp-bilan-thermique": "Thermal assessment",
      "insp-thermographie-3d": "3D thermography",
      "insp-detection-fuites": "Leak detection",
      "dommages-constat": "Damage report",
      "dommages-vandalisme": "Vandalism",
      "dommages-vol": "Theft",
      "mines-volumes-stocks": "Stock volumes",
      "mines-mnt": "Digital terrain model",
      "mines-orthophotos": "Orthophotos",
      "mines-suivi-avancement": "Progress monitoring",
      "mines-inspection-fronts": "Visual inspection of the faces",
      "immo-plan-toiture": "Roof plan",
      "immo-mesure-surfaces": "Surface measurement",
      "immo-inspection-toiture": "Roof inspection",
      "immo-photos-aeriennes": "Aerial photographs",
      "immo-video-bien": "Property video",
      "av-mariages": "Weddings",
      "av-evenements": "Events",
      "av-films-entreprise": "Corporate films",
      "av-communication-institutionnelle": "Institutional communication",
      "av-tourisme": "Tourism",
      "agri-cartographie-ndvi": "NDVI mapping",
      "agri-suivi-cultures": "Crop monitoring",
      "agri-cartographie-parcelles": "Plot mapping",
      "ind-pylones": "Pylons",
      "ind-eoliennes": "Wind turbines",
      "ind-panneaux-solaires": "Solar panels",
      "ind-canalisations": "Pipelines",
      "ind-logistique": "Logistics",
      "ind-inspection-technique": "Technical inspection",
      "ind-evaluation-dommages": "Damage assessment",
    },
    priceEntries: {
      "calcul-volume": "Volume calculation",
      "cartographie-multispectrale": "Multispectral mapping",
      "inspection-facades-balcons": "Facade and balcony inspection",
      "inspection-toiture": "Roof inspection",
      "panneaux-solaires": "Solar panels",
      "plan-toiture": "Roof plan",
      "photo-video-immobilieres": "Real-estate photo and video",
      "photo-video-aeriennes": "Aerial photo and video",
      "realisation-video": "Video production",
      "liaison-radio-panoramas": "Radio link and 360° panoramic views",
    },
    priceAudiences: {
      "copropriete": "Co-ownership",
      "particulier": "Private individual",
      "entreprise": "Company",
    },
  },


  /* Phase 5 — `/support`. Concerns and topics mirror src/data/support.ts: a
     topic whose capability is inactive is never rendered, but its strings stay
     here and come back with the capability. */
  support: {
    meta: {
      title: "Support — FEL DRONE",
      description: "A request already in progress? Tell us what it concerns and we will come back to you.",
    },
    eyebrow: "Support",
    title: "We are here for what comes next.",
    lede: "A mission in progress, a rental, a training session — tell us what your request concerns.",
    alreadyClient: "I am already a customer",
    discover: "I am discovering your services",
    concernTitle: "Your request concerns",
    concerns: { prestation: "A service", location: "A rental", formation: "Training" },
    topicTitle: "Topic",
    topics: {
      prestation: {
        "date-mission": "Change the mission date",
        livrable: "Change a deliverable",
        "reseau-pilotes": "Join the pilot network",
        autre: "Something else",
      },
      location: {
        accessoire: "Add an accessory or a drone",
        casse: "Damage or replacement",
        "modifier-location": "Change my rental",
        autre: "Something else",
      },
      formation: {
        "cours-en-ligne": "Access to the online courses",
        "changer-dates": "Change the dates",
        "rappel-instructeur": "Be called back by an instructor",
        attestation: "Missing certificate",
        financement: "Funding documents",
        "aide-mission": "Help with a mission",
        "devenir-instructeur": "Become an instructor",
        autre: "Something else",
      },
    },
    form: {
      name: "Name",
      namePlaceholder: "First and last name",
      phone: "Phone",
      phonePlaceholder: "+213 …",
      email: "Email",
      emailPlaceholder: "you@example.dz",
      reference: "Request reference (optional)",
      referencePlaceholder: "e.g. AB12CD34",
      referenceHint: "The reference is in the confirmation e-mail you received after your request.",
      message: "Your message",
      messagePlaceholder: "Describe the situation: what is planned, and what you would like to change.",
      honeypot: "Do not fill in",
      required: "Fields",
      submit: "Send my request",
      submitting: "Sending…",
      footnote: "are required. Your request is recorded and used only to answer you.",
      errors: {
        nameRequired: "Please give your name.",
        nameLength: "Between 2 and 80 characters.",
        phoneRequired: "A number lets us call you back.",
        phoneInvalid: "Invalid number — e.g. +213 6 61 61 33 99.",
        emailRequired: "An e-mail address lets us answer you.",
        emailInvalid: "Invalid e-mail format.",
        referenceLength: "64 characters maximum.",
        messageRequired: "Describe your request.",
        messageShort: "A few more words (15 characters minimum).",
        messageLong: "3,000 characters maximum.",
        rateLimited: "Too many recent submissions — try again in a minute.",
      },
      successTitle: "Request sent",
      successRef: (r) => `Reference: ${r}`,
      successBody: "We will come back to you about your request.",
      successAgain: "Send another request",
      errorTitle: "Sending failed",
      errorBody: "Your request could not be recorded. Use one of the fallbacks below — nothing is sent on your behalf.",
      offlineTitle: "The form is temporarily unavailable — nothing was sent.",
      offlineBody: (phone) => `Your message is ready: send it as a pre-filled e-mail, or call ${phone}.`,
      offlineEmail: "Send by e-mail",
      mailtoSubject: (topic) => `Support — ${topic}`,
    },
    faqTitle: "A frequently asked question?",
    faqLink: "Read the frequently asked questions",
  },

  /* Phase 6 — rental (`/location`). The label maps are keyed by the ids declared
     in src/data/fleet.ts: they also carry the ids the owner has not used yet,
     which costs nothing and reduces adding a drone to data entry. `drones` stays
     empty while the fleet is empty. */
  rental: {
    meta: {
      title: "Drone rental — FEL DRONE",
      description: "Remotely piloted drone rental under operational supervision. The process, booking and model requests.",
    },
    eyebrow: "Rental",
    title: "Rent a drone, supervised.",
    lede: "Rental is subject to the authorisations required by the regulations in force, under operational supervision.",
    legalNote: "Rental is subject to the authorisations required by the regulations in force.",
    supervision: "The rental takes place under operational supervision.",
    chooseDrone: "Choose my drone",
    fromPrice: (amount, currency) => `From ${amount} ${currency}`,
    featuredTitle: "Featured offer",
    advantagesTitle: "Advantages",
    bestTitle: "Top rentals",
    seeAll: "See all drones",
    howTitle: "How it works",
    steps: {
      choisir: { title: "Choose", body: "You choose the model, or you let us advise you." },
      reserver: { title: "Book", body: "You state the start date and the duration you need." },
      utiliser: { title: "Use", body: "The rental takes place under operational supervision." },
      restituer: { title: "Return or change", body: "You return the equipment, or you change model." },
    },
    testimonialTitle: "Testimonial",
    compareTitle: "Rent or buy",
    compareRent: "Rent",
    compareBuy: "Buy",
    comparison: {
      "cout-depart": { label: "Starting cost", rent: "Deposit and instalments", buy: "Full purchase price" },
      "changement-drone": { label: "Changing drone", rent: "Possible during the rental", buy: "Resell, then buy again" },
      polyvalence: { label: "Versatility", rent: "A model suited to each mission", buy: "A single model" },
      "assurance-casse": { label: "Breakage insurance", rent: "According to the rental conditions", buy: "To be taken out separately" },
      "cadeaux-bienvenue": { label: "Welcome gifts", rent: "According to the rental conditions", buy: "According to the reseller" },
      "dechets-electroniques": { label: "Less electronic waste", rent: "Shared, maintained equipment", buy: "Equipment kept" },
    },
    emptyFleetTitle: "No model is published yet.",
    emptyFleetBody: "Tell us what you need: we study the request and come back to you with a proposal.",
    dronesMeta: {
      title: "Drones for rent — FEL DRONE",
      description: "The drones available for rent, their plans and their accessories.",
    },
    dronesTitle: "Drones for rent",
    dronesLede: "Each model states its category, its deposit and what is included.",
    badges: {
      new: "New",
      popular: "Very popular",
      unavailable: "Unavailable",
      preorder: "Pre-order",
    },
    priceLabel: "Price",
    depositLabel: "Deposit",
    categoryLabel: "Category",
    insuranceIncluded: "Breakage insurance included",
    insuranceNotIncluded: "Breakage insurance not included",
    perDay: "/ day",
    preorderTitle: "Pre-order",
    preorderCta: "Pre-order",
    notifyCta: "Notify me",
    notifyDone: "Noted — we will tell you as soon as the model is available.",
    notifyEmail: "E-mail address",
    notifyEmailInvalid: "Invalid e-mail format.",
    otherModel: "Another model or accessory? Send a request",
    accessoriesTitle: "Accessories",
    categories: {
      compact: "Compact",
      polyvalent: "Versatile",
      professionnel: "Professional",
      cinema: "Cinema",
    },
    packItems: {
      drone: "Drone",
      batteries: "Batteries",
      radiocommande: "Transmitter",
      sac: "Carrying bag",
      valise: "Carrying case",
      helices: "Spare propellers",
      chargeur: "Charger",
      "filtres-nd": "ND filters",
      "carte-memoire": "Memory card",
    },
    advantages: {
      "assurance-casse": "Breakage insurance",
      livraison: "Delivery",
      "changement-modele": "Model change",
    },
    plans: {
      "sans-engagement": "No commitment",
      "avec-engagement": "With commitment",
    },
    damageLines: {
      "chocs-legers": "Light impacts on propellers or landing gear",
      batterie: "Battery beyond use",
      "dommages-structurels": "Structural damage",
      perte: "Loss of the drone",
      vol: "Theft",
      eau: "Immersion or water damage",
      negligence: "Non-compliant use or negligence",
    },
    faqQuestions: {
      neufs: "Are the drones new?",
      apport: "Why a deposit?",
      changement: "Can I change drone?",
      choix: "Which drone should I choose?",
      delai: "What is the delivery time?",
      achat: "Can I buy the drone?",
    },
    packTitle: "Your pack",
    presentationTitle: "Overview",
    includedTitle: "Included advantages",
    plansTitle: "Plans",
    specsTitle: "Characteristics",
    specLabels: {
      mass: "Mass",
      endurance: "Flight time",
      range: "Range",
      wind: "Maximum wind",
      camera: "Camera",
      photo: "Photo",
      video: "Video",
      obstacles: "Obstacle detection",
    },
    damageTitle: "Breakage and replacement",
    damageCovered: "Covered",
    damageNotCovered: "Not covered",
    damageCost: "Replacement cost",
    optionalAccessories: "Optional accessories",
    faqTitle: "Frequently asked questions",
    otherRentals: "Other rentals",
    detailCta: "See the model",
    booking: {
      title: "Book a rental",
      lede: "State the model, the period and the location: we answer with a proposal.",
      droneLabel: "Drone you want",
      droneAdvice: "Advise me",
      startDate: "Start date",
      durationLabel: "Duration",
      durations: {
        "1-jour": "1 day",
        "2-jours": "2 days",
        "3-jours": "3 days",
        "1-semaine": "1 week",
        "2-semaines": "2 weeks",
        "1-mois": "1 month",
        autre: "Another duration",
      },
      accessoriesLabel: "Accessories you want",
      wilaya: "Wilaya",
      wilayaPlaceholder: "e.g. El Tarf, Annaba…",
      name: "Name",
      namePlaceholder: "First and last name",
      phone: "Phone",
      phonePlaceholder: "+213 …",
      email: "Email (optional)",
      emailPlaceholder: "you@example.dz",
      message: "Useful details",
      messagePlaceholder: "Type of mission, access constraints, exact period.",
      consent: "The rental takes place under operational supervision.",
      conditions: "I have read the rental conditions.",
      honeypot: "Do not fill in",
      required: "Fields",
      submit: "Send my request",
      submitting: "Sending…",
      footnote: "are required. Your request is recorded and used only to answer you.",
      errors: {
        nameRequired: "Please give your name.",
        nameLength: "Between 2 and 80 characters.",
        phoneRequired: "A number lets us call you back.",
        phoneInvalid: "Invalid number — e.g. +213 6 61 61 33 99.",
        emailInvalid: "Invalid e-mail format.",
        startDateRequired: "Give a start date.",
        durationRequired: "Choose a duration.",
        wilayaRequired: "Give the wilaya.",
        wilayaLength: "Between 2 and 80 characters.",
        consentRequired: "Please confirm the operational supervision.",
        conditionsRequired: "Please accept the rental conditions.",
        messageLong: "3,000 characters maximum.",
        rateLimited: "Too many recent submissions — try again in a minute.",
      },
      successTitle: "Request sent",
      successRef: (r) => `Reference: ${r}`,
      successBody: "We will come back to you with a rental proposal.",
      successAgain: "Send another request",
      errorTitle: "Sending failed",
      errorBody: "Your request could not be recorded. Use one of the fallbacks below — nothing is sent on your behalf.",
      offlineTitle: "The form is temporarily unavailable — nothing was sent.",
      offlineBody: (phone) => `Your message is ready: send it as a pre-filled e-mail, or call ${phone}.`,
      offlineEmail: "Send by e-mail",
      mailtoSubject: "Rental request — FEL DRONE",
    },
    drones: {},
  },

  /* Phase 7 — shop (`/boutique`). `products` is keyed by `Product.id` and stays
     empty while the catalogue is empty; the label maps already carry the ids the
     owner has not used yet, so adding a product is data entry in one file. */
  shop: {
    meta: {
      title: "Drone shop — FEL DRONE",
      description: "Drones, accessories and spare parts. Product requests, with no basket and no online payment.",
    },
    eyebrow: "Shop",
    title: "Drones, accessories and parts.",
    lede: "Sales are subject to the authorisations required by the regulations in force. No basket, no online payment: you request a product, we come back to you.",
    legalNote: "Sales are subject to the authorisations required by the regulations in force.",
    categoriesTitle: "Categories",
    categories: { drones: "Drones", accessoires: "Accessories", pieces: "Spare parts" },
    availability: { in_stock: "Available", on_request: "On request", unavailable: "Unavailable" },
    priceLabel: "Price",
    featuredTitle: "Featured product",
    sheetCta: "Read the sheet",
    askCta: "Request this product",
    noBasket: "No basket and no online payment — a request, then an answer.",
    emptyTitle: "Tell us what you are looking for",
    emptyBody: "No product is published yet. Describe the equipment you need: we study the request and come back to you.",
    specsTitle: "Characteristics",
    specLabels: {
      masse: "Mass",
      autonomie: "Flight time",
      portee: "Range",
      camera: "Camera",
      capteur: "Sensor",
      compatibilite: "Compatibility",
      materiau: "Material",
      reference: "Reference",
    },
    otherProducts: "Other products",
    sheetMeta: (name) => `${name} — product request, with no basket and no online payment.`,
    request: {
      title: "Request a product",
      lede: "State the product and your contact details: we answer with a proposal.",
      productLabel: "Product",
      productAdvice: "Tell us what you are looking for",
      name: "Name",
      namePlaceholder: "First and last name",
      phone: "Phone",
      phonePlaceholder: "+213 …",
      email: "Email (optional)",
      emailPlaceholder: "you@example.dz",
      message: "Useful details",
      messagePlaceholder: "Quantity, intended use, timing you need.",
      honeypot: "Do not fill in",
      required: "Fields",
      submit: "Send my request",
      submitting: "Sending…",
      footnote: "are required. Your request is recorded and used only to answer you.",
      errors: {
        nameRequired: "Please give your name.",
        nameLength: "Between 2 and 80 characters.",
        phoneRequired: "A number lets us call you back.",
        phoneInvalid: "Invalid number — e.g. +213 6 61 61 33 99.",
        emailInvalid: "Invalid e-mail format.",
        messageLong: "3,000 characters maximum.",
        rateLimited: "Too many recent submissions — try again in a minute.",
      },
      successTitle: "Request sent",
      successRef: (r) => `Reference: ${r}`,
      successBody: "We will come back to you with a proposal for this product.",
      successAgain: "Send another request",
      errorTitle: "Sending failed",
      errorBody: "Your request could not be recorded. Use one of the fallbacks below — nothing is sent on your behalf.",
      offlineTitle: "The form is temporarily unavailable — nothing was sent.",
      offlineBody: (phone) => `Your message is ready: send it as a pre-filled e-mail, or call ${phone}.`,
      offlineEmail: "Send by e-mail",
      mailtoSubject: "Product request — FEL DRONE",
    },
    products: {},
  },

  /* Phase 8 — `/reglementation` (always visible) and `/formation` (FORMATION).
     The regulation facts are the three the owner dictated, word for word, with
     the Official Journal link; nothing is added, interpreted or extended. */
  regulation: {
    meta: {
      title: "Drone regulation in Algeria — FEL DRONE",
      description: "The framework applying to drones: Official Journal no. 72 of 30 October 2025, certificate of conformity, authorisation and approval.",
    },
    eyebrow: "Regulation",
    title: "The framework applying to drones.",
    lede: "Three facts, as published. Nothing else is asserted on this page.",
    factsTitle: "What the framework in force states",
    facts: [
      {
        title: "Official Journal no. 72 of 30 October 2025",
        body: "Official Journal no. 72 of 30 October 2025 governs drones.",
      },
      {
        title: "Certificate of conformity and authorisation",
        body: "A certificate of conformity and an authorisation from the National Centre for Unmanned Aircraft Systems are required before importing, using or selling a drone.",
      },
      {
        title: "Approval for commercial companies",
        body: "Commercial companies need an approval, renewable every two years.",
      },
    ],
    sourceLabel: "Official Journal of the Algerian Republic",
    sourceNote: "The texts prevail. This page neither replaces nor interprets them.",
    trainingCta: "See the training courses",
    quoteCta: "Request a quote",
  },

  /* Phase 8 — `/formation`. `courses` is keyed by the ids declared in
     src/data/training.ts: a course whose fields are all null shows only its
     name, and a course with no data is not listed. */
  training: {
    meta: {
      title: "Drone training — FEL DRONE",
      description: "Drone piloting and application training: programmes, hours, places and quote requests.",
    },
    eyebrow: "Training",
    title: "Train on drones.",
    lede: "Each course states only what is established: hours, places, prerequisites, price and programme.",
    coursesTitle: "Courses",
    courses: {
      complete: {
        name: "Complete course",
        tagline: "Piloting, safety and applications — the whole path.",
        program: [],
      },
      acceleree: {
        name: "Accelerated course",
        tagline: "The essentials of piloting in a reduced volume.",
        program: [],
      },
      "specialisation-photogrammetrie": {
        name: "Technical specialisation — photogrammetry",
        tagline: "Acquisition, processing and photogrammetric deliverables.",
        program: [],
      },
      "specialisation-thermographie": {
        name: "Technical specialisation — thermography",
        tagline: "Thermal acquisition and reading of the results.",
        program: [],
      },
      "specialisation-multispectral": {
        name: "Technical specialisation — multispectral mapping",
        tagline: "Multispectral acquisition and indices.",
        program: [],
      },
      "specialisation-epandage": {
        name: "Technical specialisation — agricultural spraying",
        tagline: "Preparation, spraying and monitoring.",
        program: [],
      },
      "specialisation-surveillance": {
        name: "Technical specialisation — surveillance",
        tagline: "Surveillance missions and reporting.",
        program: [],
      },
      "module-cadreur": { name: "Camera operator module", tagline: "Framing and aerial images.", program: [] },
      "module-photogrammetrie": { name: "Photogrammetry module", tagline: "Photogrammetric processing.", program: [] },
      "module-thermographie": { name: "Thermography module", tagline: "Thermal processing.", program: [] },
    },
    fieldLabels: {
      remoteHours: "Remote hours",
      onsiteHours: "On-site hours",
      seats: "Places",
      prerequisites: "Prerequisites",
      price: "Price",
      programPdf: "Programme (PDF)",
    },
    seatsValue: (n) => `${n} place${n === 1 ? "" : "s"}`,
    priceValue: (amount, currency) => `${amount} ${currency}`,
    quoteCta: "Request a quote",
    callbackCta: "Be called back",
    extrasTitle: "The extras",
    extras: {
      "support-pedagogique": "Teaching material handed over",
      "pret-materiel": "Equipment lent during the session",
      "suivi-post-formation": "Follow-up after the course",
      "groupe-restreint": "Small group",
    },
    prerequisites: {
      aucun: "No prerequisite",
      bases: "Piloting basics",
      photogrammetrie: "Some photogrammetry",
      thermographie: "Some thermography",
    },
    fundingTitle: "Funding",
    citiesTitle: "Cities",
    faqTitle: "Practical information",
    faq: {},
    noAuthorisationHelp:
      "We do not offer help with the regulatory authorisations: this page describes the framework, it does not replace the steps to take with the authorities.",
    emptyTitle: "No training course is published yet.",
    emptyBody: "Tell us what you want to learn: we study the request and come back to you.",
    assistant: {
      title: "Request training",
      step: (n, total) => `Step ${n} of ${total}`,
      courseLabel: "Which course?",
      courseErr: "Choose a course.",
      headcountLabel: "How many trainees?",
      headcounts: { un: "1", deux: "2", trois: "3", plus: "3 or more" },
      headcountErr: "Tell us how many trainees.",
      namesLabel: "Trainee names (optional)",
      namesPlaceholder: "One name per line",
      namesOptional: "Optional — you can give them later.",
      modeLabel: "Where does the course take place?",
      modes: { centre: "At the centre", site: "On site" },
      modeErr: "Choose the location.",
      wilayaLabel: "Wilaya of the site",
      wilayaPlaceholder: "e.g. El Tarf, Annaba…",
      wilayaErr: "Give the wilaya (2 characters minimum).",
      startLabel: "When would you like to start?",
      starts: { tot: "As soon as possible", mois: "In the coming months", semaine: "A specific week" },
      startWeekLabel: "Which week?",
      startWeekPlaceholder: "e.g. the week of 12 January",
      startErr: "Choose a start.",
      contactTitle: "Your details",
      emailLabel: "E-mail (optional)",
      recapLabels: {
        course: "Course",
        headcount: "Trainees",
        names: "Names",
        mode: "Place",
        wilaya: "Wilaya",
        start: "Start",
      },
      againLabel: "New request",
      next: "Next",
      back: "Back",
      submit: "Send my request",
      submitting: "Sending…",
    },
  },

  accounts: {
    signIn: "Sign in",
    signOut: "Sign out",
    mySpace: "My space",
    connect: "Sign in",
    createAccount: "Create an account",
    noAccount: "No account yet?",
    alreadyAccount: "Already have an account?",
    emailLabel: "E-mail address",
    passwordLabel: "Password",
    passwordHint: "Eight characters minimum.",
    newPasswordLabel: "New password",
    confirmPasswordLabel: "Confirm the password",
    passwordMismatch: "The two passwords do not match.",
    forgot: "Forgotten password?",
    signUpSent: (email) => `A confirmation e-mail has just been sent to ${email}. Confirm it to be able to sign in.`,
    whatFor: "What the account is for",
    whatForItems: [
      "Your requests, with their reference and status",
      "Your rentals, without giving the details again",
      "Your contact details pre-filled on the next request",
    ],
    requestsTitle: "My requests",
    requestsEmpty: "No request yet. A request made with this account will appear here.",
    rentalsTitle: "My rentals",
    rentalsEmpty: "No rental yet.",
    columns: { reference: "Reference", date: "Date", type: "Type", status: "Status" },
    loading: "Loading…",
    retry: "Try again",
    signedInAs: (email) => `Signed in: ${email}`,
    forgotTitle: "Forgotten password",
    forgotBody: "Enter the account's e-mail address: a reset link is sent to it.",
    forgotSubmit: "Send the link",
    forgotSent: (email) => `If an account exists for ${email}, a reset link has just been sent to it.`,
    resetTitle: "New password",
    resetBody: "Choose a new password for your account.",
    resetSubmit: "Save the password",
    resetDone: "Password saved.",
    wizardAccountTitle: "Create an account",
    wizardAccountBody:
      "A password lets you find this request again in “My space”. You can continue without an account: the request is sent all the same.",
    wizardSkip: "Continue without an account",
    errors: {
      "not-configured": "Client accounts are not enabled.",
      "invalid-credentials": "Wrong e-mail address or password.",
      "email-taken": "This e-mail address already has an account. Please sign in.",
      "weak-password": "Password too short: eight characters minimum.",
      "email-not-confirmed": "Confirm your e-mail address before signing in.",
      "rate-limited": "Too many attempts. Try again in a few minutes.",
      network: "Cannot connect. Check your network, then try again.",
      "invalid-session": "Session expired. Please sign in again.",
      unknown: "The request did not go through. Try again or contact us.",
    },
  },

  /* Phase 10 — `/rejoindre`: the pilot network (`type: "pilot"`). No mission and
     no pay are promised: the page collects a profile. */
  join: {
    title: "Join the pilot network.",
    lede: "Do you fly and are you looking for missions? Leave your profile: we come back to you when a mission matches.",
    droneLabel: "Drone you own",
    dronePlaceholder: "e.g. DJI Mavic 3, fixed wing…",
    authorisationsLabel: "Authorisations or certificates",
    authorisationsPlaceholder: "e.g. remote pilot certificate, CNSAPB authorisation…",
    experienceLabel: "Experience",
    experiencePlaceholder: "Years, types of mission, processing software…",
    wilayaLabel: "Wilaya you work in",
    wilayaPlaceholder: "e.g. El Tarf, Annaba…",
    note: "Nothing is guaranteed: no mission, no pay and no commitment are promised by this form.",
    submit: "Send my profile",
    submitting: "Sending…",
    sentTitle: "Profile sent",
    sentBody: "We keep it and come back to you if a mission matches.",
    sentReference: (reference) => `Reference: ${reference}`,
    errors: {
      drone: "Tell us which drone you fly.",
      experience: "Describe your experience (15 characters minimum).",
      wilaya: "Give the wilaya (2 characters minimum).",
      send: "The send did not go through. Try again or write to contact.feldrone@gmail.com.",
      rateLimited: "Too many recent submissions — try again in a minute.",
    },
  },

  /* Phase 10 — `/recrutement`. Offers come from src/data/jobs.ts; none is
     invented, so the records stay empty until an offer exists. */
  jobs: {
    offersTitle: "Openings",
    offers: {},
    tasksTitle: "Missions",
    tasks: {},
    requirementsTitle: "Profile we are looking for",
    requirements: {},
    contracts: { cdi: "Permanent", cdd: "Fixed term", stage: "Internship", freelance: "Freelance" },
    cityLabel: "Place",
    closingLabel: (date) => `Applications until ${date}`,
    applyCta: "Apply",
    emptyTitle: "No opening right now.",
    emptyBody: "A spontaneous application is always read: tell us what you can do, and where.",
    spontaneousTitle: "Spontaneous application",
    spontaneousBody: "Describe your profile, your drone skills and your wilaya. We answer when a place matches.",
    messageLabel: "Your application",
    messagePlaceholder: "Background, skills, drone you master, wilaya, availability…",
    submit: "Send my application",
    submitting: "Sending…",
    sentTitle: "Application sent",
    sentBody: "We keep it and come back to you if a place matches.",
    sentReference: (reference) => `Reference: ${reference}`,
    againLabel: "New application",
    errors: {
      message: "Describe your application (15 characters minimum).",
      send: "The send did not go through. Try again or write to contact.feldrone@gmail.com.",
      rateLimited: "Too many recent submissions — try again in a minute.",
    },
  },

  /* Phase 10 — `/blog`. Articles come from src/data/blog.ts; while the list is
     empty the route is not published and none of this is rendered. */
  blog: {
    featuredTitle: "Featured",
    latestTitle: "Articles",
    filtersTitle: "Categories",
    allCategories: "All",
    categories: {
      technique: "Technical",
      reglementation: "Regulation",
      chantier: "Site",
      societe: "Company",
    },
    posts: {},
    readingTime: (minutes) => `${minutes} min read`,
    readCta: "Read the article",
    backToBlog: "All articles",
    emptyTitle: "No article is published.",
    emptyBody: "The blog opens when a first article is written and translated — no article is invented.",
  },

  media: {
    caption: "Illustrative photo",
    hero: "Field technician preparing a drone for take-off beside a utility truck, outdoors",
    control: "Close-up of hands holding a drone controller with a smartphone attached, outdoors",
    safety: "Top view of a drone and its controller laid out on a table outdoors, ready for flight",
    services: {
      topographie: "Close-up of a drone in flight outdoors",
      inspection: "Drone in flight near an urban construction site",
      maintenance: "Man repairing a drone at a workbench with pliers, in a workshop",
      thermographie: "Drone carrying an infrared camera, in flight above a wooded area",
      agriculture: "Spraying drone in flight over a plot, mountains in the background",
      vente: "Close-up of a drone and its controller on a textured surface, at sunset",
      location: "Drone ready for take-off in a field at sunrise",
      prestations: "Spraying drone in flight over a cultivated plot",
    },
  },
};
