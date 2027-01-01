/**
 * FEL DRONE — i18n contract (V11).
 *
 * One typed shape per locale. Every string a visitor can read — navigation,
 * hero, sections, forms, FAQ, legal, footer, image alternative text — is a
 * field of `Dictionary`. Components never hard-code copy, so adding or
 * correcting a language is a data change, not a layout change.
 *
 * Kept deliberately dependency-free: no i18n library, no framework migration
 * (see docs/I18N.md).
 */
import type { Img } from "../lib/images";
import type { TeamMemberBase } from "../data/company";

export type Locale = "fr" | "en" | "ar";
export type Direction = "ltr" | "rtl";

export const LOCALES: Locale[] = ["fr", "en", "ar"];

/** Name of each language in its own script — used by the language selector. */
export const LOCALE_NAMES: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ar: "العربية",
};

export const LOCALE_SHORT: Record<Locale, string> = { fr: "FR", en: "EN", ar: "AR" };

/** `lang` attribute value written to <html> (region-qualified for FR/AR). */
export const LOCALE_HTML_LANG: Record<Locale, string> = {
  fr: "fr",
  en: "en",
  ar: "ar",
};

export type TeamMember = TeamMemberBase & {
  role: string;
  note?: string;
};

export type ServiceCta = {
  /** Localized button label */
  label: string;
  verb: "devis" | "location" | "prestation";
};

export type Service = {
  slug: string;
  index: string;
  title: string;
  tag: string;
  /** Home card headline: the deliverables, joined with « + » (priority poles). */
  formula?: string;
  intro: string;
  points: string[];
  steps: string[];
  cta: ServiceCta;
  image: Img;
  /**
   * Canonical value sent to POST /api/quote — always the French service name,
   * whatever the interface language: the API contract never changes with the
   * locale (see docs/BACKEND.md and docs/I18N.md).
   */
  apiValue: string;
  priority: "primary" | "secondary";
};

export type FaqItem = { q: string; a: string };
export type NavLink = { href: string; label: string };
export type Sector = { label: string; value: string };
export type MethodStep = { n: string; title: string; desc: string };
/**
 * C2 — `media` is the gate: a specimen is rendered only when a real sample
 * deliverable exists for it, and `alt` is required alongside `src` so a photo
 * can never be published without text saying what it actually shows. While no
 * sample has been supplied the field is null and the whole section stays off
 * the page (see src/data/sections.ts).
 */
export type DemonstrationItem = {
  slug: string;
  title: string;
  desc: string;
  media: { src: string; alt: string } | null;
};
/**
 * C2 — `value` is null when no verified specification exists. A null row is not
 * rendered, a group left without rows is not rendered, and a section left
 * without groups is not rendered: absence of data removes the row, it is never
 * published as a placeholder.
 */
export type EquipmentGroup = { category: string; items: { label: string; value: string | null }[] };
export type ServiceOption = { value: string; label: string };

/* -------------------------------------------------------------------------- */
/* V13 — competitive upgrade (see docs/upgrade/ANALYSIS.md)                    */
/*                                                                             */
/* Same contract discipline as V11/V12: every new visitor-facing string is a   */
/* typed dictionary field, in all three languages, so no component can ever    */
/* hard-code copy. Nothing here authorises a new CLAIM — the blocks these      */
/* strings feed are explicitly restricted to verified company data (README     */
/* "Factual rules"): no review, no client, no statistic, no price, no RC       */
/* number in the marketing flow.                                               */
/* -------------------------------------------------------------------------- */


/** One assisted-selection need. `id` is language-independent and is the key
 *  of the need → service mapping in `src/data/finder.ts`. */
export type FinderNeed = { id: string; label: string; hint: string };
/** Who carries the need — refines the wording of the recommendation only. */
export type FinderContext = { id: string; label: string };

export type ServiceFinderCopy = {
  eyebrow: string;
  title: string;
  lede: string;
  aria: string;
  questionNeed: string;
  questionContext: string;
  /** Step indicator, e.g. (1, 2) → "Question 1 sur 2". */
  stepLabel: (n: number, total: number) => string;
  pickHint: string;
  needs: FinderNeed[];
  contexts: FinderContext[];
  resultTitle: string;
  resultBody: string;
  /** Keyed by `FinderContext.id` — one honest framing per context. */
  contextNote: Record<string, string>;
  alsoTitle: string;
  resetCta: string;
};

/** Quick-fill for the quote form's wilaya field. `value` is ALWAYS the Latin
 *  registry spelling in every language — like `Service.apiValue`, data bound
 *  for the request register stays canonical so triage never has to normalise
 *  it; only the visible `label` is translated. */
export type WilayaQuick = {
  label: string;
  note: string;
  suggestions: { label: string; value: string }[];
};

/** Alternative text for every photograph used by the site. */
export type MediaAlts = {
  /**
   * C7 — every photograph on the site is licensed stock imagery, so each one is
   * captionned with this label: a visitor must never mistake an illustration for
   * a FEL DRONE mission, our own fleet or a client site. Rendered by
   * `<IllustrationTag />` inside the plate, in every language.
   */
  caption: string;
  /**
   * Alt text for each photograph. It states what the picture shows and nothing
   * else: no sensor, no output and no deliverable that the frame does not
   * contain. Subjects are verified against each photograph's Pexels page — see
   * docs/IMAGES.md for the inventory and the rule.
   */
  hero: string;
  control: string;
  safety: string;
  services: Record<string, string>;
};

/* -------------------------------------------------------------------------- */
/* V12 — route & page copy                                                     */
/* -------------------------------------------------------------------------- */

/** Every page carries its own head copy; the router applies it per route. */
export type MetaCopy = { title: string; description: string };

/**
 * Copy for one service detail page. The technical body (intro, points, steps,
 * API value) still comes from `services.list` — the page recomposes validated
 * content and only adds framing, so no capability is ever invented twice.
 */
export type ServicePageCopy = {
  /** Nav, breadcrumb and menu label — may group several poles (Vente & location). */
  label: string;
  meta: MetaCopy;
  eyebrow: string;
  lede: string;
};

export type RoutesCopy = {
  /** Labels shared by every route page. */
  common: {
    home: string;
    services: string;
    detailCta: string;
    quoteCta: string;
    contactCta: string;
    phoneCta: string;
    breadcrumb: string;
    coverageTitle: string;
    stepsTitle: string;
    ctaTitle: string;
    ctaBody: string;
    relatedTitle: string;
    backHome: string;
    /** V13 — service detail page: at-a-glance sheet + secondary CTAs. */
    sheetTitle: string;
    sheetPole: string;
    sheetPriority: string;
    sheetCoverage: string;
    sheetSteps: string;
    faqCta: string;
  };
  services: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
      note: string;
  };
  /** Keyed by route slug — see SERVICE_PAGES in src/router/routes.ts. */
  service: Record<string, ServicePageCopy>;
  devis: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    processTitle: string;
    process: { title: string; body: string }[];
    asideTitle: string;
    asideBody: string;
    asideNote: string;
    backToServices: string;
  };
  contact: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    channelsTitle: string;
    quoteTitle: string;
    quoteBody: string;
    formTitle: string;
  };
  about: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    companyTitle: string;
    companyBody: string;
    factsTitle: string;
    ctaTitle: string;
    ctaBody: string;
  };
  prestations: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    sectorsTitle: string;
    pricesTitle: string;
    pricesFrom: string;
    /** Currency suffix of a published price line ("DA" / "دج"). */
    currency: string;
    coverageTitle: string;
    coverageLede: string;
    coverageLink: string;
    /** Phase 4 — "Autre" is not a sector: it opens the project wizard. */
    other: string;
  };
  prestation: {
    metaDescription: (sector: string) => string;
    order: string;
    featuredTitle: string;
    allTitle: string;
    sectorsAria: string;
    backToAll: string;
    questionTitle: string;
    questionCta: string;
  };
  guide: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    stepsTitle: string;
    steps: { title: string; body: string }[];
    gridTitle: string;
    types: Record<string, string>;
    order: string;
  };
  zone: {
    metaDescription: (wilaya: string) => string;
    titleFor: (wilaya: string) => string;
    ledeFor: (wilaya: string) => string;
    servicesTitle: string;
    questionTitle: string;
    questionCta: string;
    backToCoverage: string;
  };
  regulation: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  training: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  data: { meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    collectedTitle: string;
    collected: string[];
    purposeTitle: string;
    purpose: string;
    providersTitle: string;
    providers: string[];
    deletionTitle: string;
    deletion: string;
    storageTitle: string;
    lawTitle: string;
    law: string;
  };

  admin: { meta: MetaCopy;
    title: string;
    lede: string;
    tokenLabel: string;
    tokenHint: string;
    tokenPlaceholder: string;
    connect: string;
    disconnect: string;
    loading: string;
    retry: string;
    unauthorized: string;
    rateLimited: string;
    unavailable: string;
    networkError: string;
    count: (n: number) => string;
    empty: string;
    searchLabel: string;
    searchPlaceholder: string;
    filterType: string;
    filterStatus: string;
    allTypes: string;
    allStatuses: string;
    types: {
      quote: string; callback: string; support: string; rental: string; purchase: string;
      training: string; pilot: string; job: string; notify: string; withdrawal: string;
    };
    statuses: { new: string; in_review: string; scheduled: string; done: string; archived: string };
    exportCsv: string;
    exportNote: string;
    columns: { date: string; type: string; contact: string; need: string; status: string };
    detailTitle: string;
    close: string;
    open: string;
    statusLabel: string;
    statusSaved: string;
    statusError: string;
    fields: {
      id: string; createdAt: string; updatedAt: string; type: string; status: string;
      name: string; phone: string; email: string; company: string; wilaya: string;
      service: string; message: string; projectName: string; prestation: string; location: string;
      timing: string; budget: string; clientType: string; taxId: string; slot: string;
      startDate: string; duration: string; training: string; headcount: string; trainingMode: string;
      trainingStart: string; reference: string;
    };
  };

  /** Phase 10 — the pages that carry no invented content. */
  join: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  jobs: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  blog: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  post: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  cookies: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  legal: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  /** `/mentions-legales` — the full legal notice, on its own page. */
  legalNotice: { meta: MetaCopy; eyebrow: string; title: string; lede: string };

  /**
   * Phase 9 — client accounts. Published only while the Supabase variables
   * exist (`src/lib/accounts.ts`); the copy stays in the three dictionaries
   * either way, exactly like every other gated surface.
   */
  login: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  forgot: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  reset: { meta: MetaCopy; eyebrow: string; title: string; lede: string };
  account: { meta: MetaCopy; eyebrow: string; title: string; lede: string };

  notFound: { meta: MetaCopy;
    code: string;
    title: string;
    body: string;
    homeCta: string;
    servicesCta: string;
  };
};

export type Dictionary = {
  /** BCP-47 tag + writing direction */
  locale: { tag: Locale; htmlLang: string; dir: Direction; name: string; short: string };

  /** Document head copy — the static tags in template.html are the French
   *  fallback; `usePageMeta` replaces them per route and language. */
  seo: { title: string; description: string };

  nav: {
    aria: string;
    mobileAria: string;
    links: NavLink[];
    /** Phase 3 — the main menu, gated on the route table (see `data/site.ts`). */
    main: {
      prestations: string;
      location: string;
      boutique: string;
      formation: string;
      support: string;
      about: string;
    };
    cta: string;
    skip: string;
    logoHome: string;
    openMenu: string;
    closeMenu: string;
    language: string;
    languageAria: string;
    /** Accessible label of the services menu trigger. */
    servicesMenu: string;
    /** V13 — accessible label of the persistent small-screen action dock. */
    dockAria: string;
  };

  hero: {
    aria: string;
    /**
     * C5 — the hero's one proof line. It replaces the former `eyebrow`, which
     * repeated the services band lede. It may only restate a fact that already
     * exists in the dictionaries (today: a retired aviation professional
     * supervises the flights — `leadership.members[].note`); no name, no title,
     * no certificate number may be added here without the owner supplying it.
     */
    proof: string;
    titleTop: string;
    titleBottom: string;
    body: (company: { legalName: string }) => string;
    ctaPrimary: string;
    ctaSecondary: string;
    phoneLabel: string;
    whatsapp: string;
    whatsappMessage: string;
    figcaption: string;
  };

  expertise: {
    eyebrow: string;
    title: string;
    lede: string;
    principles: { n: string; title: string; text: string }[];
    figcaption: string;
  };

  services: {
    eyebrow: string;
    title: string;
    lede: string;
    /** Home services section: the question headline and its two actions. */
    askTitle: string;
    ctaQuote: string;
    ctaCall: string;
    priorityBadge: string;
    /** Home page — heading of the short list of the other services. */
    othersTitle: string;
    stepsToggle: string;
    coverageLabel: (service: string) => string;
    list: Service[];
  };

  method: {
    eyebrow: string;
    title: string;
    lede: string;
    aria: string;
    steps: MethodStep[];
    /** Home page — the eight steps grouped in four phases, with a link to the
     *  full list on `/a-propos#methode`. `steps` names the step numbers. */
    summary: {
      title: string;
      phases: { steps: string; title: string; desc: string }[];
      detailLink: string;
    };
  };

  demonstration: {
    eyebrow: string;
    title: string;
    badge: string;
    disclaimer: string;
    projectsTitle: string;
    projectsBadge: string;
    projectsText: string;
    items: DemonstrationItem[];
  };

  equipment: {
    eyebrow: string;
    groups: EquipmentGroup[];
  };

  safety: {
    eyebrow: string;
    title: string;
    lede: string;
    standards: { n: string; label: string; detail: string }[];
    figcaption: string;
  };

  leadership: {
    eyebrow: string;
    title: string;
    lede: string;
    footnote: string;
    members: TeamMember[];
  };

  faq: {
    eyebrow: string;
    title: string;
    lede: string;
    askCta: string;
    items: FaqItem[];
  };

  sectors: Sector[];

  /** V13 — transparency band (verified facts + the claims we refuse to make). */

  /** V13 — assisted service selection ("quelle prestation pour quel besoin ?"). */
  finder: ServiceFinderCopy;

  /** V12 — real routes: one block of copy per page, in every language. */
  routes: RoutesCopy;

  /**
   * Place names as they must be READ by visitors. The registry values live in
   * `data/company.ts`; the French dictionary simply re-exports them, and the
   * other languages give the localized wording (Aïn El Assel / El Tarf).
   */
  place: {
    addressLine1: string;
    addressLine2: string;
    country: string;
    city: string;
    placeName: string;
    /** Ready-to-print seat line: address + country */
    seatLine: string;
  };

  /** Home page — « Nos réalisations », shown only when src/data/portfolio.ts has entries. */
  portfolio: {
    eyebrow: string;
    title: string;
  };

  contact: {
    eyebrow: string;
    title: string;
    lede: string;
    /** Home page — the two links that replace the form there. */
    homeQuote: string;
    homeWrite: string;
    plusCode: (code: string) => string;
    whatsappNote: string;
    whatsappMessage: (service: string, wilaya: string) => string;
    mapTitle: string;
    form: {
      name: string;
      namePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      phoneHint: string;
      company: string;
      companyPlaceholder: string;
      wilaya: string;
      wilayaPlaceholder: string;
      email: string;
      emailPlaceholder: string;
      service: string;
      servicePlaceholder: string;
      message: string;
      messagePlaceholder: string;
      honeypot: string;
      required: string;
      submit: string;
      submitting: string;
      footnote: string;
      options: ServiceOption[];
      /** V13 — wilaya quick-fill chips (values stay canonical Latin). */
      wilayaQuick: WilayaQuick;
      /** V13 — one reassurance line at the decision point, above submit. */
      reassure: string;
      errors: {
        nameRequired: string;
        nameLength: string;
        phoneRequired: string;
        phoneInvalid: string;
        emailInvalid: string;
        companyLength: string;
        wilayaRequired: string;
        wilayaLength: string;
        serviceRequired: string;
        messageRequired: string;
        messageShort: string;
        messageLong: string;
        rateLimited: string;
      };
      mailto: {
        subject: (service: string, name: string) => string;
        fallbackService: string;
        fallbackName: string;
        name: string;
        phone: string;
        company: string;
        wilaya: string;
        email: string;
        service: string;
        message: string;
      };
      success: {
        title: string;
        reference: string;
        body: string;
        again: string;
      };
      errorSend: string;
      offlineTitle: string;
      offlineBody: (phone: string) => string;
      offlineEmail: string;
      retry: string;
    };
  };

  legal: {
    heading: string;
    denomination: string;
    legalForm: string;
    legalFormValue: string;
    rc: string;
    rcPrefix: string;
    seat: string;
    gerant: string;
    contact: string;
    activities: string;
    activitiesJoin: string;
    activitiesList: string[];

    /**
     * Phase 10 — the legal pages. `documents` is keyed by the ids of
     * `src/data/legal/documents.ts`; a document whose text has not been supplied
     * is not published, so its wording waits here and nothing is rendered. No
     * clause in this project is written by the site.
     */
    documents: Record<string, { title: string; lede: string }>;
    updatedLabel: (date: string) => string;
    pdfLabel: string;
    notSupplied: string;
    cookies: {
      title: string;
      lede: string;
      storageTitle: string;
      /** Keyed by the ids of `STORAGE_ENTRIES` — what each entry is for. */
      storage: Record<string, string>;
      scopes: { localStorage: string; sessionStorage: string };
      columns: { key: string; scope: string; purpose: string };
      thirdPartyTitle: string;
      /** Keyed by the ids of `THIRD_PARTIES`. */
      thirdParties: Record<string, string>;
      noCookie: string;
      noTracker: string;
      howToTitle: string;
      howTo: string;
    };
    withdrawal: {
      title: string;
      lede: string;
      referenceLabel: string;
      referencePlaceholder: string;
      messageLabel: string;
      submit: string;
      submitting: string;
      sentTitle: string;
      sentBody: string;
      sentReference: (reference: string) => string;
      errors: { reference: string; message: string; send: string; rateLimited: string };
    };
  };

  footer: {
    tagline: string;
    sitemap: string;
    legalLink: string;
    contactTitle: string;
    rights: string;
    backToTop: string;
    /** Phase 10 — the four columns: Prestations, Location, Société,
     *  Informations légales. */
    columns: { prestations: string; location: string; company: string; legal: string };
    socialTitle: string;
    reviewLinkLabel: string;
    /** A sentence the company stands behind, or null: no band without it. */
    guarantee: string | null;
    legalLinks: { data: string; cookies: string };
  };


  /** Phase 10 — `/rejoindre`: the pilot network, `POST /api/quote` `type: "pilot"`. */
  join: {
    title: string;
    lede: string;
    droneLabel: string;
    dronePlaceholder: string;
    authorisationsLabel: string;
    authorisationsPlaceholder: string;
    experienceLabel: string;
    experiencePlaceholder: string;
    wilayaLabel: string;
    wilayaPlaceholder: string;
    note: string;
    submit: string;
    submitting: string;
    sentTitle: string;
    sentBody: string;
    sentReference: (reference: string) => string;
    errors: { drone: string; experience: string; wilaya: string; send: string; rateLimited: string };
  };

  /**
   * Phase 10 — `/recrutement`. Offers come from `src/data/jobs.ts`; the records
   * stay empty until one is supplied, so no offer, salary or deadline is ever
   * invented. The spontaneous application needs no data and stays open.
   */
  jobs: {
    offersTitle: string;
    offers: Record<string, { title: string; lede: string }>;
    tasksTitle: string;
    tasks: Record<string, string>;
    requirementsTitle: string;
    requirements: Record<string, string>;
    contracts: Record<string, string>;
    cityLabel: string;
    closingLabel: (date: string) => string;
    applyCta: string;
    emptyTitle: string;
    emptyBody: string;
    spontaneousTitle: string;
    spontaneousBody: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    sentTitle: string;
    sentBody: string;
    sentReference: (reference: string) => string;
    againLabel: string;
    errors: { message: string; send: string; rateLimited: string };
  };

  /**
   * Phase 10 — `/blog`. Articles come from `src/data/blog.ts`; while the list is
   * empty the route is not published and none of this is rendered.
   */
  blog: {
    featuredTitle: string;
    latestTitle: string;
    filtersTitle: string;
    allCategories: string;
    categories: Record<string, string>;
    posts: Record<string, { title: string; summary: string; body: string[] }>;
    readingTime: (minutes: number) => string;
    readCta: string;
    backToBlog: string;
    emptyTitle: string;
    emptyBody: string;
  };

  wizard: {
    title: string; close: string;
    step: (n: number, total: number) => string;
    next: string; back: string; cancel: string; submit: string;
    t1: string; t2: string; t3: string; t4: string; t5: string; t6: string; t7: string; t8: string;
    /** The three pages of the request: service and place, project details, contact. */
    p1: string; p2: string; p3: string;
    serviceLabel: string; serviceErr: string;
    projectNamePh: string; projectNameErr: string;
    place: string; placePh: string; placeErr: string; placeMaint: string;
    timingPh: string; timingErr: string;
    descPh: string; descErr: string; descMaint: string;
    counter: (n: number, max: number) => string;
    budgetErr: string;
    budgets: { moins30k: string; k30_60: string; k60_150: string; plus150k: string; unknown: string };
    emailPh: string; emailErr: string; emailRequired: string;
    password: string; passwordHint: string; passwordErr: string;
    clientType: string; particulier: string; entreprise: string;
    company: string; companyPh: string; companyErr: string;
    taxId: string; taxIdPh: string;
    firstName: string; lastName: string; nameErr: string;
    phone: string; phonePh: string; phoneErr: string; wilayaErr: string;
    consent: string; consentLink: string; consentError: string;
    recapTitle: string; recapEdit: string;
    successTitle: string; successRef: (r: string) => string; successClose: string;
    errorTitle: string; errorBody: string; fallbackEmail: string; fallbackWhatsapp: string;
    /** Shown above the fallbacks when the API answered 429. */
    rateLimited: string;
    draftNote: string;
    callback: { title: string; slot: string; matin: string; apresMidi: string; service: string; submit: string; success: string; slotErr: string };
  };

  /**
   * Phase 3 — company-supplied proof and announcements. Every value is null or
   * empty until the owner supplies it; `src/data/site.ts` derives what may be
   * rendered, so an empty array means "no block at all", never a placeholder.
   */
  site: {
    announcement: { text: string; href: string | null } | null;
    announcementClose: string;
    logosTitle: string;
    logos: { name: string; src: string; alt: string; url: string | null }[];
    reviewsTitle: string;
    reviews: { author: string; source: string; rating: number | null; text: string; date: string | null }[];
    googleRating: { value: number; count: number; url: string } | null;
    certification: { name: string; issuer: string; url: string | null } | null;
  };

  /** Phase 3 — "Que voulez-vous faire ?": the tiles under the hero. Each tile
   *  either opens the project wizard or leads to a page that is live. */
  intent: {
    title: string;
    aria: string;
    tiles: {
      service: { title: string; line: string };
      rental: { title: string; line: string };
      purchase: { title: string; line: string };
      maintenance: { title: string; line: string };
      training: { title: string; line: string };
    };
    call: string;
    write: string;
  };

  /** Phase 3 — the trust bar: facts already published elsewhere on the site,
   *  without repeating the hero (seat, supervised flights, eight-step method). */
  trust: {
    aria: string;
    items: { term: string; value: string }[];
    ratingLabel: string;
    ratingCount: (n: number) => string;
    certificationLabel: string;
  };

  /** Phase 3 — the two packaged offers. `service` is the canonical French
   *  `apiValue` the wizard pre-selects, so the API contract never changes. */
  offers: {
    title: string;
    aria: string;
    expressCta: string;
    callbackCta: string;
    items: { id: string; title: string; deliverables: string[]; service: string }[];
  };

  /**
   * Phase 4 — the sector catalogue. Keys are the ids declared in
   * `src/data/prestations.ts`; an id with no label here fails the i18n check,
   * so the data file and the three dictionaries cannot drift apart silently.
   */
  prestations: {
    sectors: Record<string, { name: string; lede: string }>;
    categories: Record<string, string>;
    items: Record<string, string>;
    /** "À partir de" lines — one label per planned entry (phase 4). */
    priceEntries: Record<string, string>;
    priceAudiences: Record<string, string>;
  };


  /**
   * Phase 5 — `/support`. Concerns and topics mirror `src/data/support.ts`; a
   * concern whose capability is inactive (FORMATION = non) is never rendered,
   * so its strings stay in the dictionary and come back with the capability.
   */
  support: {
    meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    alreadyClient: string;
    discover: string;
    concernTitle: string;
    concerns: { prestation: string; location: string; formation: string };
    topicTitle: string;
    topics: {
      prestation: { "date-mission": string; livrable: string; "reseau-pilotes": string; autre: string };
      location: { accessoire: string; casse: string; "modifier-location": string; autre: string };
      formation: {
        "cours-en-ligne": string;
        "changer-dates": string;
        "rappel-instructeur": string;
        attestation: string;
        financement: string;
        "aide-mission": string;
        "devenir-instructeur": string;
        autre: string;
      };
    };
    form: {
      name: string;
      namePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      reference: string;
      referencePlaceholder: string;
      referenceHint: string;
      message: string;
      messagePlaceholder: string;
      honeypot: string;
      required: string;
      submit: string;
      submitting: string;
      footnote: string;
      errors: {
        nameRequired: string;
        nameLength: string;
        phoneRequired: string;
        phoneInvalid: string;
        emailRequired: string;
        emailInvalid: string;
        referenceLength: string;
        messageRequired: string;
        messageShort: string;
        messageLong: string;
        rateLimited: string;
      };
      successTitle: string;
      successRef: (reference: string) => string;
      successBody: string;
      successAgain: string;
      errorTitle: string;
      errorBody: string;
      offlineTitle: string;
      offlineBody: (phone: string) => string;
      offlineEmail: string;
      mailtoSubject: (topic: string) => string;
    };
    faqTitle: string;
    faqLink: string;
  };

  /**
   * Phase 6 — rental (`/location`). Every label map is keyed by an id declared
   * in `src/data/fleet.ts`; the maps carry the wording for ids the owner has not
   * used yet, which costs nothing and keeps the fleet a pure data-entry task.
   * `drones` is empty until a real drone exists.
   */
  rental: {
    meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    legalNote: string;
    supervision: string;
    chooseDrone: string;
    fromPrice: (amount: string, currency: string) => string;
    featuredTitle: string;
    advantagesTitle: string;
    bestTitle: string;
    seeAll: string;
    howTitle: string;
    steps: Record<string, { title: string; body: string }>;
    testimonialTitle: string;
    compareTitle: string;
    compareRent: string;
    compareBuy: string;
    comparison: Record<string, { label: string; rent: string; buy: string }>;
    emptyFleetTitle: string;
    emptyFleetBody: string;
    dronesMeta: MetaCopy;
    dronesTitle: string;
    dronesLede: string;
    badges: Record<string, string>;
    priceLabel: string;
    depositLabel: string;
    categoryLabel: string;
    insuranceIncluded: string;
    insuranceNotIncluded: string;
    perDay: string;
    preorderTitle: string;
    preorderCta: string;
    notifyCta: string;
    notifyDone: string;
    /** Label of the e-mail field in the "notify me" dialog. */
    notifyEmail: string;
    notifyEmailInvalid: string;
    otherModel: string;
    accessoriesTitle: string;
    categories: Record<string, string>;
    packItems: Record<string, string>;
    advantages: Record<string, string>;
    plans: Record<string, string>;
    damageLines: Record<string, string>;
    faqQuestions: Record<string, string>;
    packTitle: string;
    presentationTitle: string;
    includedTitle: string;
    plansTitle: string;
    specsTitle: string;
    specLabels: Record<string, string>;
    damageTitle: string;
    damageCovered: string;
    damageNotCovered: string;
    damageCost: string;
    optionalAccessories: string;
    faqTitle: string;
    otherRentals: string;
    detailCta: string;
    booking: {
      title: string;
      lede: string;
      droneLabel: string;
      droneAdvice: string;
      startDate: string;
      durationLabel: string;
      durations: Record<string, string>;
      accessoriesLabel: string;
      wilaya: string;
      wilayaPlaceholder: string;
      name: string;
      namePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      message: string;
      messagePlaceholder: string;
      consent: string;
      conditions: string;
      honeypot: string;
      required: string;
      submit: string;
      submitting: string;
      footnote: string;
      errors: {
        nameRequired: string;
        nameLength: string;
        phoneRequired: string;
        phoneInvalid: string;
        emailInvalid: string;
        startDateRequired: string;
        durationRequired: string;
        wilayaRequired: string;
        wilayaLength: string;
        consentRequired: string;
        conditionsRequired: string;
        messageLong: string;
        rateLimited: string;
      };
      successTitle: string;
      successRef: (reference: string) => string;
      successBody: string;
      successAgain: string;
      errorTitle: string;
      errorBody: string;
      offlineTitle: string;
      offlineBody: (phone: string) => string;
      offlineEmail: string;
      mailtoSubject: string;
    };
    /** Per-drone copy, keyed by `Drone.id`. Empty while the fleet is empty. */
    drones: Record<string, { name: string; tagline: string; presentation: string; faq: Record<string, string> }>;
  };

  /**
   * Phase 7 — the shop (`/boutique`). `products` is keyed by `Product.id` and
   * stays empty while the catalogue is empty; the label maps already carry the
   * wording for the ids the owner has not used yet, so adding a product is data
   * entry in one file.
   */
  shop: {
    meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    legalNote: string;
    categoriesTitle: string;
    categories: { drones: string; accessoires: string; pieces: string };
    availability: { in_stock: string; on_request: string; unavailable: string };
    priceLabel: string;
    featuredTitle: string;
    sheetCta: string;
    askCta: string;
    noBasket: string;
    emptyTitle: string;
    emptyBody: string;
    specsTitle: string;
    specLabels: Record<string, string>;
    otherProducts: string;
    sheetMeta: (name: string) => string;
    request: {
      title: string;
      lede: string;
      productLabel: string;
      productAdvice: string;
      name: string;
      namePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      message: string;
      messagePlaceholder: string;
      honeypot: string;
      required: string;
      submit: string;
      submitting: string;
      footnote: string;
      errors: {
        nameRequired: string;
        nameLength: string;
        phoneRequired: string;
        phoneInvalid: string;
        emailInvalid: string;
        messageLong: string;
        rateLimited: string;
      };
      successTitle: string;
      successRef: (reference: string) => string;
      successBody: string;
      successAgain: string;
      errorTitle: string;
      errorBody: string;
      offlineTitle: string;
      offlineBody: (phone: string) => string;
      offlineEmail: string;
      mailtoSubject: string;
    };
    /** Per-product copy, keyed by `Product.id`. Empty while the catalogue is. */
    products: Record<string, { name: string; description: string }>;
  };

  /**
   * Phase 8 — `/reglementation` (always visible) and `/formation` (FORMATION).
   * The regulation facts are the three the owner dictated, word for word, with
   * the Official Journal link; nothing is added, interpreted or extended.
   */
  regulation: {
    meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    factsTitle: string;
    facts: { title: string; body: string }[];
    sourceLabel: string;
    sourceNote: string;
    trainingCta: string;
    quoteCta: string;
  };

  /**
   * Phase 8 — `/formation`. `courses` is keyed by the ids declared in
   * `src/data/training.ts`; a course whose fields are all null shows only its
   * name, and a course with no data at all is not listed.
   */
  training: {
    meta: MetaCopy;
    eyebrow: string;
    title: string;
    lede: string;
    coursesTitle: string;
    courses: Record<string, { name: string; tagline: string; program: string[] }>;
    fieldLabels: {
      remoteHours: string;
      onsiteHours: string;
      seats: string;
      prerequisites: string;
      price: string;
      programPdf: string;
    };
    seatsValue: (n: number) => string;
    priceValue: (amount: string, currency: string) => string;
    quoteCta: string;
    callbackCta: string;
    extrasTitle: string;
    /** Keys used by `TrainingCourse.extras` — an id with no data is never shown. */
    extras: Record<string, string>;
    /** Keys used by `TrainingCourse.prerequisites`. */
    prerequisites: Record<string, string>;
    /** The body comes from `TRAINING_FUNDING` (data): no band without a value. */
    fundingTitle: string;
    citiesTitle: string;
    faqTitle: string;
    /** Keyed by the ids listed in `TRAINING_FAQ` — a question without an answer
     *  is not asked. */
    faq: Record<string, { q: string; a: string }>;
    noAuthorisationHelp: string;
    emptyTitle: string;
    emptyBody: string;
    assistant: {
      title: string;
      step: (n: number, total: number) => string;
      courseLabel: string;
      courseErr: string;
      headcountLabel: string;
      headcounts: { un: string; deux: string; trois: string; plus: string };
      headcountErr: string;
      namesLabel: string;
      namesPlaceholder: string;
      namesOptional: string;
      modeLabel: string;
      modes: { centre: string; site: string };
      modeErr: string;
      wilayaLabel: string;
      wilayaPlaceholder: string;
      wilayaErr: string;
      startLabel: string;
      starts: { tot: string; mois: string; semaine: string };
      startWeekLabel: string;
      startWeekPlaceholder: string;
      startErr: string;
      contactTitle: string;
      emailLabel: string;
      /** Short nouns for the recap rows — the questions above are too long. */
      recapLabels: { course: string; headcount: string; names: string; mode: string; wilaya: string; start: string };
      againLabel: string;
      next: string;
      back: string;
      submit: string;
      submitting: string;
    };
  };

  /**
   * Phase 9 — client accounts: the header entry point, `/connexion`, the two
   * password pages, `/mon-espace` and the wizard's account step. Nothing here is
   * rendered while `ACCOUNTS_ENABLED` is false — no « Se connecter », no route,
   * and every assistant still works without an account.
   *
   * The status and type labels of a request are NOT repeated here: `/mon-espace`
   * reads `routes.admin.statuses` and `routes.admin.types`, so one status has one
   * wording on the whole site.
   */
  accounts: {
    signIn: string;
    signOut: string;
    mySpace: string;
    connect: string;
    createAccount: string;
    noAccount: string;
    alreadyAccount: string;
    emailLabel: string;
    passwordLabel: string;
    passwordHint: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    passwordMismatch: string;
    forgot: string;
    /** Sign-up succeeded but Supabase asks for an e-mail confirmation first. */
    signUpSent: (email: string) => string;
    whatFor: string;
    whatForItems: string[];
    requestsTitle: string;
    requestsEmpty: string;
    rentalsTitle: string;
    rentalsEmpty: string;
    columns: { reference: string; date: string; type: string; status: string };
    loading: string;
    retry: string;
    signedInAs: (email: string) => string;
    forgotTitle: string;
    forgotBody: string;
    forgotSubmit: string;
    forgotSent: (email: string) => string;
    resetTitle: string;
    resetBody: string;
    resetSubmit: string;
    resetDone: string;
    wizardAccountTitle: string;
    wizardAccountBody: string;
    wizardSkip: string;
    /** Keyed by the `AuthFailure` values of `src/lib/supabase.ts` — Supabase's
     *  own wording is mapped, never shown. */
    errors: Record<string, string>;
  };

  media: MediaAlts;
};
