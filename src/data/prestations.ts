/**
 * FEL DRONE — prestations by sector (phase 4).
 *
 * The catalogue the sector pages are built from. Language-independent, like
 * `finder.ts` and `sections.ts`: this module owns the structure and the
 * decision, the dictionaries own every visible word (`dict.prestations`).
 *
 * HARD RULES (docs/SPEC_FINAL.md, phase 4)
 *  · each prestation carries the capability it `requires`, and is shown only
 *    while that capability is active. T (topography) and C (site) are always
 *    active; PV, I, TH and MS follow section 0 — all four are answered "non"
 *    today, so every prestation that needs them is built and invisible;
 *  · a sector with fewer than three visible prestations is hidden, and its URL
 *    answers with `/services` instead of an almost-empty page;
 *  · the home page's own `sectors` band is untouched: this catalogue feeds
 *    `/prestations`, `/prestations/[secteur]` and the industry list on
 *    `/services`;
 *  · clicking a prestation opens the project wizard pre-filled with the
 *    canonical French `apiValue` of the service that carries it, so
 *    `POST /api/quote` keeps receiving the identifiers it has always received.
 *
 * Codes: T = topographie · C = chantier · PV = photo et vidéo ·
 *        I = inspection industrielle · TH = thermique · MS = multispectral.
 */
import { FEATURES } from "./features";

export type CapabilityCode = "T" | "C" | "PV" | "I" | "TH" | "MS";

/** Capability → the switch in `src/data/features.ts` that owns it. */
export const CAPABILITY_ACTIVE: Record<CapabilityCode, boolean> = {
  // T and C are the two published poles: they are always active.
  T: true,
  C: true,
  PV: FEATURES.PHOTO_VIDEO,
  I: FEATURES.INSPECTION_INDUSTRIELLE,
  TH: FEATURES.CAMERA_THERMIQUE,
  MS: FEATURES.CAPTEUR_MULTISPECTRAL,
};

/** Canonical French `apiValue` the wizard pre-selects for a capability. */
export const CAPABILITY_SERVICE: Record<CapabilityCode, string> = {
  T: "Topographie & photogrammétrie",
  C: "Suivi & inspection de chantier",
  PV: "Autre",
  I: "Suivi & inspection de chantier",
  TH: "Thermographie",
  MS: "Agriculture",
};

export type PrestationItem = {
  /** Stable id, unique across the catalogue; key of `dict.prestations.items`. */
  id: string;
  requires: CapabilityCode;
  /** Shown in the sector's "up to six" highlighted row. */
  featured?: boolean;
};

export type PrestationCategory = {
  /** Key of `dict.prestations.categories`; null renders no heading. */
  id: string | null;
  items: PrestationItem[];
};

export type Sector = {
  /** URL slug — `/prestations/[slug]`; key of `dict.prestations.sectors`. */
  slug: string;
  categories: PrestationCategory[];
};

export const SECTORS: Sector[] = [
  {
    slug: "construction-btp",
    categories: [
      {
        id: "architecture-urbanisme",
        items: [
          { id: "archi-illustration-3d", requires: "PV" },
          { id: "archi-mnt-mns", requires: "T", featured: true },
          { id: "archi-orthophotos", requires: "T" },
          { id: "archi-panoramas-360", requires: "PV" },
          { id: "archi-photogrammetrie", requires: "T" },
          { id: "archi-reconnaissance-terrain", requires: "T" },
          { id: "archi-modelisation-3d", requires: "T", featured: true },
          { id: "archi-video-projet", requires: "PV", featured: true },
          { id: "archi-visite-virtuelle", requires: "PV" },
        ],
      },
      {
        id: "chantier",
        items: [
          { id: "chantier-suivi", requires: "C", featured: true },
          { id: "chantier-releve-3d", requires: "T" },
          { id: "chantier-mesure-surfaces-volumes", requires: "T", featured: true },
          { id: "chantier-panoramas-360", requires: "PV" },
          { id: "chantier-timelapse", requires: "PV" },
        ],
      },
      {
        id: "inspection-technique",
        items: [
          { id: "insp-toiture", requires: "C" },
          { id: "insp-zones-difficiles", requires: "C" },
          { id: "insp-panneaux-solaires", requires: "I" },
          { id: "insp-bilan-thermique", requires: "TH", featured: true },
          { id: "insp-thermographie-3d", requires: "TH" },
          { id: "insp-detection-fuites", requires: "TH" },
        ],
      },
      {
        id: "dommages-assurance",
        items: [
          { id: "dommages-constat", requires: "C" },
          { id: "dommages-vandalisme", requires: "C" },
          { id: "dommages-vol", requires: "C" },
        ],
      },
    ],
  },
  {
    slug: "mines-carrieres",
    categories: [
      {
        id: null,
        items: [
          { id: "mines-volumes-stocks", requires: "T" },
          { id: "mines-mnt", requires: "T" },
          { id: "mines-orthophotos", requires: "T" },
          { id: "mines-suivi-avancement", requires: "T" },
          { id: "mines-inspection-fronts", requires: "C" },
        ],
      },
    ],
  },
  {
    slug: "immobilier",
    categories: [
      {
        id: null,
        items: [
          { id: "immo-plan-toiture", requires: "T" },
          { id: "immo-mesure-surfaces", requires: "T" },
          { id: "immo-inspection-toiture", requires: "C" },
          { id: "immo-photos-aeriennes", requires: "PV" },
          { id: "immo-video-bien", requires: "PV" },
        ],
      },
    ],
  },
  {
    slug: "audiovisuel-medias",
    categories: [
      {
        id: null,
        items: [
          { id: "av-mariages", requires: "PV" },
          { id: "av-evenements", requires: "PV" },
          { id: "av-films-entreprise", requires: "PV" },
          { id: "av-communication-institutionnelle", requires: "PV" },
          { id: "av-tourisme", requires: "PV" },
        ],
      },
    ],
  },
  {
    slug: "agriculture-viticulture",
    categories: [
      {
        id: null,
        items: [
          { id: "agri-cartographie-ndvi", requires: "MS" },
          { id: "agri-suivi-cultures", requires: "MS" },
          { id: "agri-cartographie-parcelles", requires: "T" },
        ],
      },
    ],
  },
  {
    slug: "industrie-logistique",
    categories: [
      {
        id: null,
        items: [
          { id: "ind-pylones", requires: "I" },
          { id: "ind-eoliennes", requires: "I" },
          { id: "ind-panneaux-solaires", requires: "I" },
          { id: "ind-canalisations", requires: "I" },
          { id: "ind-logistique", requires: "I" },
          { id: "ind-inspection-technique", requires: "I" },
          { id: "ind-evaluation-dommages", requires: "I" },
        ],
      },
    ],
  },
];

/** A prestation is shown only while every capability it needs is active. */
export const isPrestationVisible = (item: PrestationItem): boolean => CAPABILITY_ACTIVE[item.requires];

export type VisibleCategory = { id: string | null; items: PrestationItem[] };
export type VisibleSector = Sector & { categories: VisibleCategory[]; featured: PrestationItem[] };

/** At most six highlighted prestations per sector, in catalogue order. */
const FEATURED_LIMIT = 6;

/** A sector needs three visible prestations to deserve its own page. */
export const MIN_SECTOR_ITEMS = 3;

/** The sectors that may be published, with their visible content computed. */
export function visibleSectors(): VisibleSector[] {
  return SECTORS.map((sector) => {
    const categories = sector.categories
      .map((category) => ({ id: category.id, items: category.items.filter(isPrestationVisible) }))
      .filter((category) => category.items.length > 0);
    const featured = categories
      .flatMap((category) => category.items)
      .filter((item) => item.featured)
      .slice(0, FEATURED_LIMIT);
    return { ...sector, categories, featured };
  }).filter((sector) => sector.categories.flatMap((category) => category.items).length >= MIN_SECTOR_ITEMS);
}

export function visibleSector(slug: string): VisibleSector | null {
  return visibleSectors().find((sector) => sector.slug === slug) ?? null;
}

/** Every slug declared in the catalogue — a known slug that is hidden still
 *  answers with `/services`, rather than with a 404. */
export const SECTOR_SLUGS: string[] = SECTORS.map((sector) => sector.slug);

export const prestationPath = (slug: string) => `/prestations/${slug}`;

/**
 * The industry catalogue that also feeds `/services`: the same data, one short
 * window per item and a "Demander un devis" that opens the wizard. Empty while
 * capability I is inactive, which is the case today — nothing is rendered.
 */
export const industryItems = (): PrestationItem[] =>
  (SECTORS.find((sector) => sector.slug === "industrie-logistique")?.categories[0]?.items ?? []).filter(
    isPrestationVisible,
  );

/* ------------------------------------------------------------------ */
/* Guide (phase 4) — mission types, kept honest by the catalogue       */
/* ------------------------------------------------------------------ */

export type GuideType = {
  /** Key of `dict.routes.guide.types`. */
  id: string;
  /** Prestation ids that serve this type; the type is shown only while at
   *  least one of them is active. */
  items: string[];
};

export const GUIDE_TYPES: GuideType[] = [
  { id: "entreprise", items: ["av-films-entreprise", "chantier-suivi", "ind-inspection-technique"] },
  { id: "institutionnel", items: ["av-communication-institutionnelle"] },
  { id: "immobilier", items: ["immo-plan-toiture", "immo-mesure-surfaces", "immo-inspection-toiture", "immo-photos-aeriennes", "immo-video-bien"] },
  { id: "evenements", items: ["av-evenements"] },
  { id: "mariage", items: ["av-mariages"] },
  { id: "tourisme", items: ["av-tourisme"] },
  { id: "agriculture", items: ["agri-cartographie-ndvi", "agri-suivi-cultures", "agri-cartographie-parcelles"] },
];

const ITEM_BY_ID: Map<string, PrestationItem> = new Map(
  SECTORS.flatMap((sector) => sector.categories.flatMap((category) => category.items)).map((item) => [item.id, item]),
);

export type VisibleGuideType = GuideType & { visible: PrestationItem[] };

/** The mission types that have at least one active prestation, with those
 *  prestations — the grid never shows a type the catalogue cannot serve. */
export function visibleGuideTypes(): VisibleGuideType[] {
  return GUIDE_TYPES.map((type) => ({
    ...type,
    visible: type.items.flatMap((id) => {
      const item = ITEM_BY_ID.get(id);
      return item && isPrestationVisible(item) ? [item] : [];
    }),
  })).filter((type) => type.visible.length > 0);
}

/** The canonical service a prestation opens the wizard with. */
export const serviceOf = (item: PrestationItem): string => CAPABILITY_SERVICE[item.requires];
