/**
 * Owner answers — section 0 of `docs/SPEC_FINAL.md`, recorded 2026-09-17.
 *
 * Every capability the final site may show is gated here. `false` means: the
 * feature is built but invisible everywhere (pages, menu, sitemap, forms);
 * turning it on later is a one-line change in this file. Nothing in this file
 * is displayed as-is — visible labels live in the i18n dictionaries.
 */

/** Date the owner answered the section-0 table (docs/SPEC_FINAL.md §0). */
export const FEATURES_ANSWERED_ON = "2026-09-17";

export const FEATURES = {
  /** Drone rental — pages `/location`, `/location/drones`, `/location/[id]`. */
  LOCATION: true,
  /** On-demand sales, no online payment — `/boutique`. */
  BOUTIQUE: true,
  /** Training — `/formation` and its wizard branch stay invisible. */
  FORMATION: false,
  /** Photo & video services — capability code PV stays inactive. */
  PHOTO_VIDEO: false,
  /** Industrial inspection — capability code I stays inactive. */
  INSPECTION_INDUSTRIELLE: false,
  /** Thermal camera — drives `OWNER_SENSOR_INPUTS.thermal`. */
  CAMERA_THERMIQUE: false,
  /** Multispectral (NDVI) sensor — drives `OWNER_SENSOR_INPUTS.multispectral`. */
  CAPTEUR_MULTISPECTRAL: false,
  /** Client accounts (Supabase) — active only once the anon keys are set. */
  COMPTES_CLIENTS: true,
  /** Wilayas served, using the same values as the quote form's wilaya field. */
  WILAYAS: ["El Tarf"],
  /** Closed list of budget choices offered by the project wizard. */
  BUDGETS: [
    "moins-30k",
    "30k-60k",
    "60k-150k",
    "plus-150k",
    "inconnu",
  ],
  /** French reference labels of BUDGETS, exactly as the owner wrote them. */
  BUDGET_LABELS_FR: [
    "Moins de 30 000 DA",
    "30 000 à 60 000 DA",
    "60 000 à 150 000 DA",
    "Plus de 150 000 DA",
    "Je ne sais pas encore",
  ],
  /** Empty → phase 11 builds nothing. */
  ENVELOPPE: "",
} as const;

export type BudgetId = (typeof FEATURES.BUDGETS)[number];

/** True when a budget id belongs to the owner's closed list. */
export const isBudgetId = (value: unknown): value is BudgetId =>
  typeof value === "string" && (FEATURES.BUDGETS as readonly string[]).includes(value);
