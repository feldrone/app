/**
 * FEL DRONE — "à partir de" price lines (phase 4).
 *
 * The owner listed ten entries and supplied no amount, so every value is null
 * and nothing renders: a line appears only when it carries a price AND its
 * capability is active (`CAPABILITY_ACTIVE`). Filling one `value` below is the
 * only step needed to publish that line — no component changes, no copy
 * changes, and no line is ever shown without a number behind it.
 *
 * Amounts are in dinars; the currency suffix comes from the dictionary
 * (`routes.prestations.currency`), so the Arabic page reads the same amount
 * with the abbreviation the owner already uses in the budget brackets.
 */
import { CAPABILITY_ACTIVE, type CapabilityCode } from "./prestations";

export type PriceAudience = {
  /** Key of `dict.prestations.priceAudiences`; null for a single-price entry. */
  audience: string | null;
  /** `null` = not supplied: this row is not rendered. */
  value: number | null;
};

export type PriceEntry = {
  /** Key of `dict.prestations.priceEntries`. */
  id: string;
  requires: CapabilityCode;
  prices: PriceAudience[];
};

export const PRICES: PriceEntry[] = [
  { id: "calcul-volume", requires: "T", prices: [{ audience: null, value: null }] },
  { id: "cartographie-multispectrale", requires: "MS", prices: [{ audience: null, value: null }] },
  { id: "inspection-facades-balcons", requires: "C", prices: [{ audience: null, value: null }] },
  {
    id: "inspection-toiture",
    requires: "C",
    prices: [
      { audience: "copropriete", value: null },
      { audience: "particulier", value: null },
      { audience: "entreprise", value: null },
    ],
  },
  { id: "panneaux-solaires", requires: "I", prices: [{ audience: null, value: null }] },
  { id: "plan-toiture", requires: "T", prices: [{ audience: null, value: null }] },
  { id: "photo-video-immobilieres", requires: "PV", prices: [{ audience: null, value: null }] },
  { id: "photo-video-aeriennes", requires: "PV", prices: [{ audience: null, value: null }] },
  { id: "realisation-video", requires: "PV", prices: [{ audience: null, value: null }] },
  { id: "liaison-radio-panoramas", requires: "PV", prices: [{ audience: null, value: null }] },
];

export type PublishedPrice = { id: string; rows: { audience: string | null; value: number }[] };

/** Entries that may be printed: an active capability and at least one amount. */
export function publishedPrices(): PublishedPrice[] {
  return PRICES.filter((entry) => CAPABILITY_ACTIVE[entry.requires])
    .map((entry) => ({
      id: entry.id,
      rows: entry.prices.flatMap((row) => (row.value === null ? [] : [{ audience: row.audience, value: row.value }])),
    }))
    .filter((entry) => entry.rows.length > 0);
}

/** True once at least one price line can be published. */
export const hasPrices = (): boolean => publishedPrices().length > 0;
