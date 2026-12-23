/**
 * FEL DRONE — assisted service selection: the mapping (V13).
 *
 * Language-independent on purpose. The dictionaries own the *wording* of each
 * need and each context (`dict.finder.needs` / `.contexts`); this module owns
 * the *logic* — which existing service pole a need points at — so a translation
 * can never change what the site recommends, and no recommendation can ever
 * point at a service the company does not declare.
 *
 * HARD RULES
 *  · every target is an existing entry of `services.list` (V11) and an existing
 *    route of `SERVICE_PAGES` (V12) — nothing new is offered;
 *  · `legacy` is the `services.list` slug, used only to recover the canonical
 *    French `apiValue` handed to `POST /api/quote` (the API contract is
 *    locale-independent, exactly as in `utils/quote.ts`);
 *  · `route` is the `/services/:slug` page the visitor is sent to;
 *  · the result is a **suggestion**, never a promise: the component says so and
 *    the existing editorial line stays "devis sur étude".
 */
import type { ServicePageSlug } from "../router/routes";

export type FinderNeedId =
  | "relever"
  | "chantier"
  | "installation"
  | "atelier"
  | "cultures"
  | "acheter"
  | "louer";

export type FinderContextId = "company" | "institution" | "individual" | "undecided";

export type FinderTarget = {
  /** `services.list` slug — recovers the canonical `apiValue`. */
  legacy: string;
  /** `/services/:slug` route. */
  route: ServicePageSlug;
  /** Two related poles shown as alternatives. */
  also: ServicePageSlug[];
};

export const FINDER_MAP: Record<FinderNeedId, FinderTarget> = {
  relever: { legacy: "topographie", route: "topographie", also: ["inspection", "agriculture"] },
  chantier: { legacy: "suivi-chantier", route: "inspection", also: ["topographie", "thermographie"] },
  installation: { legacy: "thermographie", route: "thermographie", also: ["inspection", "maintenance"] },
  atelier: { legacy: "maintenance", route: "maintenance", also: ["vente-location", "inspection"] },
  cultures: { legacy: "agriculture", route: "agriculture", also: ["topographie", "thermographie"] },
  acheter: { legacy: "vente", route: "vente-location", also: ["maintenance", "inspection"] },
  louer: { legacy: "location", route: "vente-location", also: ["topographie", "inspection"] },
};

export const FINDER_NEED_IDS = Object.keys(FINDER_MAP) as FinderNeedId[];

export const FINDER_CONTEXT_IDS: FinderContextId[] = [
  "company",
  "institution",
  "individual",
  "undecided",
];

/** `true` only for ids this module actually maps — keeps the dictionaries and
 *  the logic honest if one of them drifts. */
export function isFinderNeedId(value: string): value is FinderNeedId {
  return (FINDER_NEED_IDS as string[]).includes(value);
}

export function isFinderContextId(value: string): value is FinderContextId {
  return (FINDER_CONTEXT_IDS as string[]).includes(value);
}
