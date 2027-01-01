/**
 * FEL DRONE — route table (V12).
 *
 * Real paths, no hash routing: every journey the site cares about has its own
 * URL that can be refreshed, shared and indexed. The table is deliberately
 * declarative so the router, the SEO layer, the sitemap and the i18n checker
 * all read the same source.
 *
 * V12 keeps the V11 anchors working *in addition*: the home page still exposes
 * `#expertise`, `#services`, `#methode`, `#securite`, `#faq`, `#contact` and
 * `#mentions-legales`, so older links keep resolving while the navigation rail
 * points at real routes.
 *
 * C4: `#direction` moved to `/a-propos`, which is where the leadership band
 * lives now — the landing page no longer carries it. An older `/#direction`
 * link still loads the home page rather than failing; it has no section to
 * scroll to, and `/a-propos#direction` is the anchor that resolves.
 *
 * C4 (second pass): `#expertise` and `#securite` moved to `/a-propos` with it,
 * and `#faq` moved to `/contact`, beside the form that answers those questions.
 * The navigation entries were retargeted rather than dropped, so every anchor
 * still resolves somewhere; an older `/#expertise`, `/#securite` or `/#faq` link
 * loads the home page exactly as `/#direction` does — no failure, no section.
 * The landing page keeps `#services`, `#methode`, `#contact` and
 * `#mentions-legales`.
 *
 * C2: `#demonstration` and `#equipement` exist only while their sections have
 * real content — sample media, verified specifications (`data/sections.ts`).
 * An older link to either still loads the home page rather than failing; it
 * simply has no section to scroll to until that content is supplied, and the
 * navigation stops offering it in the meantime.
 */

export type RouteName =
  | "home"
  | "services"
  | "service"
  | "devis"
  | "contact"
  | "about"
  | "prestations"
  | "prestation"
  | "guide"
  | "zone"
  | "support"
  | "location"
  | "locationDrones"
  | "locationDrone"
  | "boutique"
  | "product"
  | "regulation"
  | "training"
  | "join"
  | "jobs"
  | "blog"
  | "post"
  | "cookies"
  | "legal"
  | "legalNotice"
  | "login"
  | "forgot"
  | "reset"
  | "account"
  | "data"
  | "admin"
  | "notFound";

export type RouteMatch = {
  name: RouteName;
  /** Only set for `name === "service"` — the six service detail pages. */
  serviceSlug?: ServicePageSlug;
  /** Only set for `name === "prestation"` — a visible sector of the catalogue. */
  sectorSlug?: string;
  /** Only set for `name === "zone"` — a covered wilaya. */
  wilayaSlug?: string;
  /** Only set for `name === "locationDrone"` — a drone of the fleet. */
  droneId?: string;
  /** Only set for `name === "product"` — a product of the catalogue. */
  productId?: string;
  /** Only set for `name === "post"` — an article of the blog. */
  postId?: string;
  /** Only set for `name === "legal"` — a published legal document. */
  legalId?: string;
  /** The path that was matched (normalised). */
  path: string;
};

/**
 * The four legal documents, at the root. Each one is published only when the
 * owner supplied its text (or a PDF) — see `src/data/legal/documents.ts`. Until
 * then the address answers with `/` and is replaced, so no clause the company
 * did not write is ever reachable.
 */
const LEGAL_SLUGS = ["cgu", "cgv", "conditions-location", "renonciation"];

/** The address of one published legal document. */
export const legalPath = (slug: string) => `/${slug}`;

/** The address of one article. */
export const postPath = (id: string) => `/blog/${id}`;

/**
 * The four account addresses, as a list so `matchRoute` can refuse all of them
 * in one line while the Supabase variables are missing.
 */
const ACCOUNT_PATHS = ["/connexion", "/mot-de-passe-oublie", "/nouveau-mot-de-passe", "/mon-espace"];

/** Top-level routes. Order matters only for readability. */
export const PATHS = {
  home: "/",
  services: "/services",
  devis: "/devis",
  contact: "/contact",
  about: "/a-propos",
  prestations: "/prestations",
  guide: "/guide",
  zones: "/zones",
  support: "/support",
  location: "/location",
  boutique: "/boutique",
  /* Phase 8 — `/reglementation` is always published: the legal framework exists
     whatever the company's answers are. `/formation` follows FORMATION. */
  regulation: "/reglementation",
  formation: "/formation",
  /* Phase 9 — client accounts. Published only while the Supabase variables
     exist (`ACCOUNTS_ENABLED`); otherwise none of these addresses is in
     `allPaths()`, the sitemap or the header, and each one answers with `/`. */
  /* Phase 10 — the pages that carry no invented content. `/blog` and the four
     legal documents exist only once their data does (see `matchRoute`). */
  join: "/rejoindre",
  jobs: "/recrutement",
  blog: "/blog",
  cookies: "/cookies",
  login: "/connexion",
  forgot: "/mot-de-passe-oublie",
  reset: "/nouveau-mot-de-passe",
  account: "/mon-espace",
  data: "/donnees-personnelles",
  /** The full legal notice (formerly a band above every footer). */
  legalNotice: "/mentions-legales",
  /** Phase 2 — private register. Deliberately absent from `allPaths()`, so it
   *  never reaches `public/sitemap.xml`; the page also asks for `noindex`. */
  admin: "/admin",
} as const;

/**
 * The six service detail pages. `/services/vente-location` deliberately groups
 * the two commercial poles (Vente, Location) into one page: they are the same
 * conversation for a buyer, and the corporate site must not let commerce
 * dominate the professional services.
 *
 * `sources` maps a route to the V11 service entries whose already-validated,
 * already-translated content the page reuses. Nothing new is claimed: the
 * detail pages recompose verified content instead of inventing capabilities.
 */
import { coverageBySlug, COVERAGE } from "../data/coverage";
import { FEATURES } from "../data/features";
import { fleetSlugs } from "../data/fleet";
import { productSlugs } from "../data/products";
import { SECTOR_SLUGS, visibleSector, visibleSectors } from "../data/prestations";
import { isServicePublished } from "../data/sections";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { hasPosts, postById, postSlugs } from "../data/blog";
import { legalDocumentBySlug, legalSlugs } from "../data/legal/documents";

export type ServicePageSlug =
  | "topographie"
  | "inspection"
  | "thermographie"
  | "agriculture"
  | "maintenance"
  | "vente-location";

export const SERVICE_PAGES: { slug: ServicePageSlug; sources: string[] }[] = [
  { slug: "topographie", sources: ["topographie"] },
  { slug: "inspection", sources: ["suivi-chantier"] },
  { slug: "maintenance", sources: ["maintenance"] },
  { slug: "thermographie", sources: ["thermographie"] },
  { slug: "agriculture", sources: ["agriculture"] },
  { slug: "vente-location", sources: ["vente", "location"] },
];

export const SERVICE_PAGE_SLUGS: ServicePageSlug[] = SERVICE_PAGES.map((s) => s.slug);

/**
 * The detail pages that exist for a visitor (C6). `SERVICE_PAGES` stays the full
 * catalogue — it is what the router matches against and what a restored sensor
 * republishes — while the sitemap, the structured data and the index page list
 * only what can actually be performed.
 */
export const publishedServicePages = () => SERVICE_PAGES.filter((page) => isServicePublished(page.slug));

/**
 * Map a V11 service entry (the seven commercial poles) to its V12 route. Vente
 * and Location both live on `/services/vente-location`.
 */
export function routeForLegacyService(legacySlug: string): string | null {
  const page = SERVICE_PAGES.find((p) => p.sources.includes(legacySlug));
  return page ? servicePath(page.slug) : null;
}

export function servicePath(slug: string): string {
  return `/services/${slug}`;
}

/** Phase 4 — one sector of the prestation catalogue. */
export function prestationPath(slug: string): string {
  return `/prestations/${slug}`;
}

/** Phase 4 — one covered wilaya. */
export function zonePath(slug: string): string {
  return `/zones/${slug}`;
}

/** Phase 6 — one drone of the rental fleet. */
export function dronePath(id: string): string {
  return `/location/${id}`;
}

/** Phase 7 — one product sheet. */
export function productPath(id: string): string {
  return `/boutique/${id}`;
}

/**
 * Every route the sitemap and the SEO layer know about.
 *
 * `/admin` is intentionally not here: it is a private register, linked from
 * nowhere on the site, absent from the sitemap and served with `noindex`.
 */
export function allPaths(): string[] {
  return [
    PATHS.home,
    PATHS.services,
    ...publishedServicePages().map((page) => servicePath(page.slug)),
    PATHS.prestations,
    ...visibleSectors().map((sector) => prestationPath(sector.slug)),
    PATHS.guide,
    PATHS.support,
    /* Phase 6 — `/location` exists as soon as LOCATION is answered "oui"; the
       drone list and the detail pages exist only while the fleet does, so an
       empty fleet publishes one URL instead of an empty catalogue. */
    ...(FEATURES.LOCATION ? [PATHS.location] : []),
    ...(FEATURES.LOCATION && fleetSlugs().length > 0
      ? [`${PATHS.location}/drones`, ...fleetSlugs().map((id) => dronePath(id))]
      : []),
    /* Phase 7 — `/boutique` exists as soon as BOUTIQUE is answered "oui"; the
       product sheets exist only while the catalogue carries products. */
    ...(FEATURES.BOUTIQUE ? [PATHS.boutique] : []),
    ...(FEATURES.BOUTIQUE ? productSlugs().map((id) => productPath(id)) : []),
    /* Phase 8 — the framework page is always in the sitemap; the training page
       only while the capability is on. */
    PATHS.regulation,
    ...(FEATURES.FORMATION ? [PATHS.formation] : []),
    /* Phase 10 — `/rejoindre`, `/recrutement` and `/cookies` are always
       published; the blog and a legal document exist only with their data. */
    PATHS.join,
    PATHS.jobs,
    PATHS.cookies,
    ...(hasPosts() ? [PATHS.blog, ...postSlugs().map((id) => postPath(id))] : []),
    ...legalSlugs().map((slug) => legalPath(slug)),
    /* Phase 9 — the account routes exist only with the Supabase keys. */
    ...(ACCOUNTS_ENABLED ? [PATHS.login, PATHS.forgot, PATHS.reset, PATHS.account] : []),
    ...COVERAGE.map((zone) => zonePath(zone.slug)),
    PATHS.devis,
    PATHS.contact,
    PATHS.about,
    PATHS.data,
    PATHS.legalNotice,
  ];
}

/**
 * Normalise a browser path into the app's own path space:
 *  · strip the deployment base (`/app/` on GitHub Pages, `/` on Vercel)
 *  · drop query/hash, collapse duplicate slashes
 *  · drop the trailing slash except for the root
 */
export function normalizePath(raw: string, base: string): string {
  let path = (raw || "/").split("?")[0].split("#")[0];
  const normalisedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  if (normalisedBase && normalisedBase !== "/" && path.startsWith(normalisedBase)) {
    path = path.slice(normalisedBase.length) || "/";
  }
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path.startsWith("/") ? path : `/${path}`;
}

/** Resolve a normalised path to a route. Unknown paths → the 404 view. */
export function matchRoute(path: string): RouteMatch {
  if (path === PATHS.home) return { name: "home", path };
  if (path === PATHS.services) return { name: "services", path };
  if (path === PATHS.devis) return { name: "devis", path };
  if (path === PATHS.contact) return { name: "contact", path };
  if (path === PATHS.about) return { name: "about", path };
  if (path === PATHS.legalNotice) return { name: "legalNotice", path };
  if (path === PATHS.prestations) return { name: "prestations", path };
  if (path.startsWith("/prestations/")) {
    const slug = path.slice("/prestations/".length);
    /* Phase 4 — a declared sector with fewer than three visible prestations is
       not published: its address answers with the catalogue instead, exactly
       like a withdrawn service, so the URL is neither shared nor indexed. */
    if (SECTOR_SLUGS.includes(slug)) {
      if (!visibleSector(slug)) return { name: "services", path: PATHS.services };
      return { name: "prestation", sectorSlug: slug, path };
    }
  }
  if (path === PATHS.guide) return { name: "guide", path };
  if (path === PATHS.support) return { name: "support", path };
  /* Phase 7 — the shop. The route exists only while BOUTIQUE is answered "oui";
     a sheet exists only while the catalogue carries that product, so an address
     for a product that is not published answers with `/boutique`. */
  if (FEATURES.BOUTIQUE && path === PATHS.boutique) return { name: "boutique", path };
  if (FEATURES.BOUTIQUE && path.startsWith(`${PATHS.boutique}/`)) {
    const id = path.slice(`${PATHS.boutique}/`.length);
    if (productSlugs().includes(id)) return { name: "product", productId: id, path };
    return { name: "boutique", path: PATHS.boutique };
  }
  /* Phase 6 — rental. The route exists only while LOCATION is answered "oui";
     the catalogue and the detail pages only while the fleet has a drone, so an
     address for a model that is not published answers with `/location`. */
  if (FEATURES.LOCATION && path === PATHS.location) return { name: "location", path };
  if (FEATURES.LOCATION && path === `${PATHS.location}/drones`) {
    if (fleetSlugs().length === 0) return { name: "location", path: PATHS.location };
    return { name: "locationDrones", path };
  }
  if (FEATURES.LOCATION && path.startsWith(`${PATHS.location}/`)) {
    const id = path.slice(`${PATHS.location}/`.length);
    if (id === "drones") return { name: "location", path: PATHS.location };
    if (fleetSlugs().includes(id)) return { name: "locationDrone", droneId: id, path };
    return { name: "location", path: PATHS.location };
  }
  /* Phase 8 — the framework is published whatever the answers are; the training
     page exists only while FORMATION is answered "oui", so a withdrawn address
     answers with `/` and is replaced in the browser. */
  /* Phase 10 — the pilot network, the careers page and the storage inventory are
     always published: they state facts and collect a message, nothing invented. */
  if (path === PATHS.join) return { name: "join", path };
  if (path === PATHS.jobs) return { name: "jobs", path };
  if (path === PATHS.cookies) return { name: "cookies", path };
  /* The blog exists only once an article is written; an article exists only once
     it is in the list — neither address is shared or indexed before that. */
  if (path === PATHS.blog) return hasPosts() ? { name: "blog", path } : { name: "home", path: PATHS.home };
  if (path.startsWith(`${PATHS.blog}/`)) {
    if (!hasPosts()) return { name: "home", path: PATHS.home };
    const id = path.slice(`${PATHS.blog}/`.length);
    if (postById(id)) return { name: "post", postId: id, path };
    return { name: "blog", path: PATHS.blog };
  }
  /* A legal document is published only with the owner's own text; while it is
     missing the address answers with `/` rather than showing a template. */
  if (LEGAL_SLUGS.includes(path.slice(1))) {
    const document = legalDocumentBySlug(path.slice(1));
    return document ? { name: "legal", legalId: document.id, path } : { name: "home", path: PATHS.home };
  }
  /* Phase 9 — without the Supabase variables there is no account surface at
     all: each address answers with `/` and is replaced in the browser. */
  if (!ACCOUNTS_ENABLED && ACCOUNT_PATHS.includes(path)) return { name: "home", path: PATHS.home };
  if (path === PATHS.login) return { name: "login", path };
  if (path === PATHS.forgot) return { name: "forgot", path };
  if (path === PATHS.reset) return { name: "reset", path };
  if (path === PATHS.account) return { name: "account", path };
  if (path === PATHS.regulation) return { name: "regulation", path };
  /* While FORMATION is answered "non", `/formation` answers with `/` and the
     address is replaced — the same treatment as a withdrawn sector or model. */
  if (path === PATHS.formation) return FEATURES.FORMATION ? { name: "training", path } : { name: "home", path: PATHS.home };
  if (path.startsWith("/zones/")) {
    const slug = path.slice("/zones/".length);
    if (coverageBySlug(slug)) return { name: "zone", wilayaSlug: slug, path };
  }
  if (path === PATHS.data) return { name: "data", path };
  if (path === PATHS.admin) return { name: "admin", path };
  if (path.startsWith("/services/")) {
    const slug = path.slice("/services/".length);
    if ((SERVICE_PAGE_SLUGS as string[]).includes(slug)) {
      /* C6 — a withdrawn service is not a dead end. The catalogue answers, and
         `App.tsx` replaces the URL so the withdrawn path is neither shared nor
         bookmarked. An older link keeps working instead of 404-ing. */
      if (!isServicePublished(slug)) return { name: "services", path: PATHS.services };
      return { name: "service", serviceSlug: slug as ServicePageSlug, path };
    }
  }
  return { name: "notFound", path };
}
