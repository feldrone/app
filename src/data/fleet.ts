/**
 * FEL DRONE — the rental fleet (phase 6).
 *
 * **The fleet is empty.** The owner supplied no drone, no price, no deposit, no
 * pack, no characteristic and no rental condition, so nothing here invents one:
 * every list is empty, and every band on `/location` is derived from those
 * lists, which means the page presents the process and the request form and
 * draws no card at all.
 *
 * Filling the fleet is data entry, not code:
 *  1. add an entry to `FLEET` (the id is the URL — `/location/[id]`);
 *  2. add its copy — name, tagline, presentation, FAQ answers — to
 *     `dict.rental.drones[id]` in `src/data/content.{fr,en,ar}.ts`;
 *  3. card, detail page, "best rentals" band, sitemap entry and menu entry all
 *     appear by themselves (`publishedFleet()`, `allPaths()`).
 *
 * `fleet.example.ts` holds two drones marked "Exemple", merged **in development
 * only**, so the pages can be laid out against real shapes without publishing a
 * drone the company does not own.
 *
 * A `null` always removes the line it belongs to: no price means no "à partir
 * de", no characteristic means no row in the unfoldable sheet, no answer means
 * the question is not asked.
 */

/** Badges a card may carry — `null` means no badge, never an empty frame. */
export type FleetBadge = "new" | "popular" | "unavailable" | "preorder";

/** Keys of `dict.rental.specLabels` — the eight unfolded characteristics. */
export type SpecKey = "mass" | "endurance" | "range" | "wind" | "camera" | "photo" | "video" | "obstacles";

export type DroneImage = { src: string; srcSet?: string; width: number; height: number; alt: string };

export type DronePlan = {
  /** Key of `dict.rental.plans`. */
  id: string;
  /** Deposit ("apport") in dinars; null = not supplied. */
  deposit: number | null;
  /** Price of the formula; null = not supplied. */
  price: number | null;
  commitment: boolean;
};

export type Drone = {
  /** URL slug — `/location/[id]`, and the key of `dict.rental.drones`. */
  id: string;
  /**
   * Fallback display name, used only when the dictionary carries no entry for
   * this id — which is the case for the development examples. Real drones are
   * named in all three dictionaries, and `label` stays the canonical French
   * value sent to the API.
   */
  label: string;
  /** True for the development-only example fleet. */
  example: boolean;
  /** Key of `dict.rental.categories`. */
  category: string;
  badge: FleetBadge | null;
  /** Daily price in dinars; null = not supplied, so no "à partir de". */
  pricePerDay: number | null;
  /** Deposit ("apport") in dinars; null = not supplied. */
  deposit: number | null;
  /** True only when breakage insurance really is included. */
  insurance: boolean;
  image: DroneImage | null;
  /** Pack content — keys of `dict.rental.packItems` (each carries its icon). */
  pack: string[];
  /** Included advantages — keys of `dict.rental.advantages`. */
  advantages: string[];
  plans: DronePlan[];
  /** Characteristic values, already formatted with their unit ("249 g"). */
  specs: Partial<Record<SpecKey, string>>;
  damage: {
    /** Keys of `dict.rental.damageLines`. */
    covered: string[];
    notCovered: string[];
    /** Replacement cost, formatted; null = not supplied. */
    cost: string | null;
  };
  /** Optional accessories — ids present in `RENTAL_ACCESSORIES`. */
  accessories: string[];
  /** Answered FAQ questions — keys of `dict.rental.faqQuestions`. A question
   *  without an answer in `dict.rental.drones[id].faq` is not asked. */
  faq: string[];
  /** Other drone ids shown at the bottom of the detail page. */
  related: string[];
};

/* ------------------------------------------------------------------ */
/* The fleet — empty                                                    */
/* ------------------------------------------------------------------ */

export const FLEET: Drone[] = [];

/** Accessories offered for rent; keys of `dict.rental.accessories`. */
export type RentalAccessory = { id: string; pricePerDay: number | null };
export const RENTAL_ACCESSORIES: RentalAccessory[] = [];

/* ------------------------------------------------------------------ */
/* Offer-level facts — a band appears only when the data says so        */
/* ------------------------------------------------------------------ */

/** Keys of `dict.rental.advantages`: what the rental offer really includes. */
export type RentalAdvantageId = "assurance-casse" | "livraison" | "changement-modele";
export const RENTAL_ADVANTAGES: RentalAdvantageId[] = [];

/**
 * Keys of `dict.rental.comparison` — the "Louer ou acheter" table. A row is
 * listed only when it is true for us, so the table never claims an advantage the
 * company does not give (no welcome gift, no breakage insurance, no e-waste
 * argument until the owner says so).
 */
export type ComparisonRowId =
  | "cout-depart"
  | "changement-drone"
  | "polyvalence"
  | "assurance-casse"
  | "cadeaux-bienvenue"
  | "dechets-electroniques";
export const COMPARISON_ROWS: ComparisonRowId[] = [];

/** The four steps of "Comment ça marche" — fixed by the owner's brief. */
export const RENTAL_STEPS = ["choisir", "reserver", "utiliser", "restituer"] as const;
export type RentalStepId = (typeof RENTAL_STEPS)[number];

/** Rental conditions — a document or page that really exists. */
export const RENTAL_CONDITIONS_URL: string | null = null;

/** One customer testimonial, only if the owner supplies it. */
export const RENTAL_TESTIMONIAL: { author: string; text: string } | null = null;

/** The highlighted offer — a drone id, or none. */
export const FEATURED_RENTAL_ID: string | null = null;

/** The "best rentals" band shows at most three drones. */
export const BEST_RENTALS_LIMIT = 3;

/* ------------------------------------------------------------------ */
/* Derivations                                                         */
/* ------------------------------------------------------------------ */

import { FLEET_EXAMPLE } from "./fleet.example";

/**
 * The fleet the site may show: the real drones, plus the two marked "Exemple"
 * entries in development only. `import.meta.env.DEV` is replaced by a literal at
 * build time, so the production bundle drops the example branch — and the guard
 * on `import.meta` keeps this module usable by the plain-node route probes in
 * `scripts/`, where Vite's defines do not exist.
 */
export function publishedFleet(): Drone[] {
  const dev = typeof import.meta !== "undefined" && Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
  return dev ? [...FLEET, ...FLEET_EXAMPLE] : FLEET;
}

/** A drone by id, or null — an unknown id is a 404, never a blank page. */
export function droneById(id: string): Drone | null {
  return publishedFleet().find((drone) => drone.id === id) ?? null;
}

/** Slugs for `allPaths()` and the sitemap (real fleet only — never examples). */
export const fleetSlugs = (): string[] => FLEET.map((drone) => drone.id);

/** Drones that can actually be rented, in catalogue order, at most three. */
export function bestRentals(): Drone[] {
  return publishedFleet()
    .filter((drone) => drone.badge !== "unavailable")
    .slice(0, BEST_RENTALS_LIMIT);
}

/** The highlighted offer, when the owner named one and it exists. */
export function featuredRental(): Drone | null {
  if (!FEATURED_RENTAL_ID) return null;
  return droneById(FEATURED_RENTAL_ID);
}

/** The lowest daily price in the fleet, or null — never a rounded invention. */
export function lowestPrice(): number | null {
  const prices = publishedFleet()
    .map((drone) => drone.pricePerDay)
    .filter((price): price is number => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/** Drones in pre-order, which offer "Précommander" or "Me prévenir". */
export const preorderDrones = (): Drone[] => publishedFleet().filter((drone) => drone.badge === "preorder");

/** Accessories a drone offers, resolved from the catalogue. */
export const accessoriesOf = (drone: Drone): RentalAccessory[] =>
  RENTAL_ACCESSORIES.filter((accessory) => drone.accessories.includes(accessory.id));

/** True once the company has one drone to rent — feeds the transparency band. */
export const hasFleet = (): boolean => FLEET.length > 0;
