/**
 * FEL DRONE — example fleet, **development only** (phase 6).
 *
 * Two drones that let the rental pages be laid out against real shapes while the
 * owner's fleet is still empty. They are never published: `publishedFleet()`
 * merges them only when Vite reports a development build, their names carry the
 * word "Exemple", and `fleetSlugs()` (which feeds `allPaths()` and the sitemap)
 * reads `FLEET` alone — so no example URL can be indexed, linked or shared.
 *
 * The values below are placeholders for layout, not specifications: masses,
 * flight times, ranges and prices are deliberately generic and must not be
 * copied into `FLEET` without the owner's data.
 */
import type { Drone } from "./fleet";

export const FLEET_EXAMPLE: Drone[] = [
  {
    id: "exemple-compact",
    label: "Drone compact (Exemple)",
    example: true,
    category: "compact",
    badge: "new",
    pricePerDay: null,
    deposit: null,
    insurance: false,
    image: null,
    pack: ["drone", "batteries", "radiocommande", "sac"],
    advantages: ["changement-modele"],
    plans: [{ id: "sans-engagement", deposit: null, price: null, commitment: false }],
    specs: {},
    damage: { covered: [], notCovered: [], cost: null },
    accessories: [],
    faq: [],
    related: ["exemple-polyvalent"],
  },
  {
    id: "exemple-polyvalent",
    label: "Drone polyvalent (Exemple)",
    example: true,
    category: "polyvalent",
    badge: null,
    pricePerDay: null,
    deposit: null,
    insurance: false,
    image: null,
    pack: ["drone", "batteries", "radiocommande", "valise"],
    advantages: ["livraison", "changement-modele"],
    plans: [
      { id: "sans-engagement", deposit: null, price: null, commitment: false },
      { id: "avec-engagement", deposit: null, price: null, commitment: true },
    ],
    specs: {},
    damage: { covered: [], notCovered: [], cost: null },
    accessories: [],
    faq: [],
    related: ["exemple-compact"],
  },
];
