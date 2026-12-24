/**
 * FEL DRONE — which sections exist, and which links may point at them (C2).
 *
 * Language-independent on purpose, like `finder.ts`: the dictionaries own the
 * wording, this module owns the decision. A section that has no verified
 * content is not published with placeholders in it — it is not published at
 * all, and neither is any link that would take a visitor to it.
 *
 * HARD RULES
 *  · the decision is **derived from the data**, never from a flag somebody has
 *    to remember to flip. Equipment exists as soon as one specification row
 *    carries a verified value; Demonstration exists as soon as one specimen
 *    carries real sample media (with its alt text — the type requires both);
 *  · "no data" removes the row, then the group, then the section, then the
 *    navigation entry, in that order. Nothing is left behind to render empty;
 *  · the components and the data keep their shape, so filling a value in
 *    `content.fr.ts` / `.en.ts` / `.ar.ts` brings the section, its nav entry
 *    and its footer entry back without touching a single component;
 *  · the nav links themselves stay in the dictionaries. Filtering happens here,
 *    at render time, so the three languages can never drift apart and a link
 *    can never outlive its section.
 */
import type { Dictionary, NavLink } from "../i18n/types";

/** True once at least one specification row holds a verified value. */
export const hasEquipment = (dict: Dictionary): boolean =>
  dict.equipment.groups.some((group) => group.items.some((item) => item.value !== null));

/** True once at least one specimen has real sample media to show. */
export const hasDemonstration = (dict: Dictionary): boolean =>
  dict.demonstration.items.some((item) => item.media !== null);

/**
 * The rows a group is allowed to publish: only the ones with a verified value,
 * narrowed to `string` so no component has to assert its way past the null.
 * A group left without rows disappears, and the caller drops the section when
 * no group is left.
 */
export const publishedEquipmentGroups = (dict: Dictionary) =>
  dict.equipment.groups
    .map((group) => ({
      ...group,
      items: group.items.flatMap((item) => (item.value === null ? [] : [{ ...item, value: item.value }])),
    }))
    .filter((group) => group.items.length > 0);

/** The specimens that have real media, with `media` narrowed to its object. */
export const publishedDemonstrationItems = (dict: Dictionary) =>
  dict.demonstration.items.flatMap((item) => (item.media === null ? [] : [{ ...item, media: item.media }]));

/**
 * Section anchors that only exist while their section does. A hash that is not
 * listed here is a plain anchor and is always kept.
 */
const GATED_ANCHORS: { hash: string; exists: (dict: Dictionary) => boolean }[] = [
  { hash: "#equipement", exists: hasEquipment },
  { hash: "#demonstration", exists: hasDemonstration },
];

/** The navigation entries a visitor may actually be offered, in nav order. */
export const visibleNavLinks = (dict: Dictionary): NavLink[] =>
  dict.nav.links.filter((link) => {
    if (!link.href.includes("#")) return true;
    const hash = link.href.slice(link.href.indexOf("#"));
    const gate = GATED_ANCHORS.find((candidate) => candidate.hash === hash);
    return gate ? gate.exists(dict) : true;
  });
