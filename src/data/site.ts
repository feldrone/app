/**
 * FEL DRONE — what the site is allowed to show about itself (phase 3).
 *
 * Same contract as `sections.ts`: the dictionaries and the owner's data own the
 * wording and the values, this module owns the decision, and the decision is
 * always **derived from the data** — never from a flag somebody has to remember
 * to flip. An empty array or a null removes the block, its title, its nav entry
 * and its line in the transparency band, in that order. Nothing is left behind
 * to render empty, and no placeholder is ever published.
 *
 * Two of the derivations are still stubs on purpose: prices arrive with
 * `src/data/prices.ts` (phase 4) and the fleet with `src/data/fleet.ts`
 * (phase 6). Until those files hold a real value, the transparency band keeps
 * stating that no price and no fleet specification is displayed — which is
 * true, and stops being true by itself the day the data is filled in.
 */
import type { Dictionary } from "../i18n/types";
import { FEATURES } from "./features";
import { hasPrices } from "./prices";
import { hasFleet } from "./fleet";
import { PATHS, matchRoute } from "../router/routes";

/**
 * A page is "live" when the router resolves its path to a real view. This is
 * what keeps the rule "a link appears only if its page is active" mechanical:
 * the day `/location`, `/boutique`, `/support`, `/prestations` or `/formation`
 * are added to `src/router/routes.ts`, every tile and menu entry that points at
 * them appears with them — no second list to keep in sync.
 */
export const isRouteLive = (path: string): boolean => matchRoute(path).name !== "notFound";

/** The closable announcement band: one non-empty sentence, or no band at all. */
export const publishedAnnouncement = (dict: Dictionary) => {
  const item = dict.site.announcement;
  return item && item.text.trim().length > 0 ? item : null;
};

/** Client logos: a name and a real file, or nothing. */
export const publishedLogos = (dict: Dictionary) =>
  dict.site.logos.filter((logo) => logo.name.trim().length > 0 && logo.src.trim().length > 0);

/** Reviews: an author and a text, or nothing. A rating alone is not a review. */
export const publishedReviews = (dict: Dictionary) =>
  dict.site.reviews.filter((review) => review.author.trim().length > 0 && review.text.trim().length > 0);

/** Google rating slot — value, count and the live source it links to. */
export const publishedRating = (dict: Dictionary) => {
  const rating = dict.site.googleRating;
  return rating && rating.url.trim().length > 0 ? rating : null;
};

/** Certification slot — a name and who issued it. */
export const publishedCertification = (dict: Dictionary) => {
  const item = dict.site.certification;
  return item && item.name.trim().length > 0 && item.issuer.trim().length > 0 ? item : null;
};

/** Derived from `src/data/prices.ts`: true once one entry carries an amount. */
export const hasPublishedPrices = (): boolean => hasPrices();

/** Derived from `src/data/fleet.ts`: true once the company has a drone to rent.
 *  The example fleet is development-only and never counts. */
export const hasPublishedFleet = (): boolean => hasFleet();

/** The categories of proof that are still absent, keyed as the dictionary is. */
export type AbsentProof = {
  reviews: boolean;
  logos: boolean;
  stats: boolean;
  prices: boolean;
  fleet: boolean;
  certifications: boolean;
};

export const absentProof = (dict: Dictionary): AbsentProof => ({
  reviews: publishedReviews(dict).length === 0 && publishedRating(dict) === null,
  logos: publishedLogos(dict).length === 0,
  // No statistics are collected anywhere: volumes, years in activity and
  // success rates have no data source at all, so the line always stands.
  stats: true,
  prices: !hasPublishedPrices(),
  fleet: !hasPublishedFleet(),
  certifications: publishedCertification(dict) === null,
});

/** True as soon as one category of proof is published somewhere on the site. */
export const hasAnyProof = (dict: Dictionary): boolean =>
  Object.values(absentProof(dict)).some((absent) => !absent);

/* ------------------------------------------------------------------ */
/* Phase 10 — footer furniture that needs its own data                 */
/* ------------------------------------------------------------------ */

/**
 * Social networks. Empty today: the site shows no icon it cannot back, because
 * an icon is a claim that the account exists and is the company's. A label is a
 * proper name ("LinkedIn", "Instagram"), so it is data rather than a dictionary
 * entry — nothing about it changes between the three languages.
 */
export type SocialLink = { id: string; label: string; href: string };

export const SOCIAL_LINKS: SocialLink[] = [];

/**
 * A link to the company's reviews — Google, Facebook, a sector directory. Null
 * today: `publishedReviews()` is empty and `publishedRating()` is null, so there
 * is nothing to link to. The label is translated (`dict.footer.reviewLinkLabel`);
 * only the address is data.
 */
export const REVIEW_LINK: { href: string } | null = null;

/** The networks with a real address — an empty href is not a link. */
export const publishedSocial = (): SocialLink[] => SOCIAL_LINKS.filter((link) => link.href.trim().length > 0 && link.label.trim().length > 0);

/** The reviews link, only when an address exists. */
export const publishedReviewLink = (): { href: string } | null => {
  /* Through a local, so the day `REVIEW_LINK` carries an address the narrowing
     does not collapse to `never` on the strength of today's null. */
  const link = REVIEW_LINK as { href: string } | null;
  return link && link.href.trim().length > 0 ? link : null;
};

/* ------------------------------------------------------------------ */
/* Main menu (phase 3)                                                 */
/* ------------------------------------------------------------------ */

export type MainNavEntry = { key: string; label: string; href: string };

/**
 * The main menu: Prestations, Location, Boutique, Formation, Support, À propos.
 *
 * An entry exists only when its page is live, and the capability entries also
 * obey section 0 — so today the rail carries "Prestations" (pointing at the
 * catalogue that exists, `/services`, until `/prestations` arrives in phase 4)
 * and "À propos". Nothing has to be switched on later: adding the route to
 * `src/router/routes.ts` makes the entry appear by itself.
 */
export const mainNav = (dict: Dictionary): MainNavEntry[] => {
  const labels = dict.nav.main;
  const prestations = isRouteLive("/prestations")
    ? "/prestations"
    : isRouteLive(PATHS.services)
      ? PATHS.services
      : null;

  const entries: (MainNavEntry | null)[] = [
    prestations ? { key: "prestations", label: labels.prestations, href: prestations } : null,
    FEATURES.LOCATION && isRouteLive("/location")
      ? { key: "location", label: labels.location, href: "/location" }
      : null,
    FEATURES.BOUTIQUE && isRouteLive("/boutique")
      ? { key: "boutique", label: labels.boutique, href: "/boutique" }
      : null,
    FEATURES.FORMATION && isRouteLive("/formation")
      ? { key: "formation", label: labels.formation, href: "/formation" }
      : null,
    isRouteLive("/support") ? { key: "support", label: labels.support, href: "/support" } : null,
    isRouteLive(PATHS.about) ? { key: "about", label: labels.about, href: PATHS.about } : null,
  ];
  return entries.filter((entry): entry is MainNavEntry => entry !== null);
};
