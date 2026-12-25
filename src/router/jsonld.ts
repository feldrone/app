/**
 * FEL DRONE — per-route structured data (V13 — competitive upgrade).
 *
 * WHY THIS FILE EXISTS
 * The site is one static bundle: `template.html` carries a single `Organization`
 * node, so all eleven indexable URLs told crawlers exactly the same thing. The
 * competitor's formation hub at least describes its own products. This module
 * gives every route its own truthful node — `FAQPage` on the landing page (the
 * ten real questions already rendered there), `ItemList` on `/services`,
 * `Service` + `BreadcrumbList` on each detail page, `BreadcrumbList` elsewhere —
 * which is what makes FAQ rich results and breadcrumb trails eligible at all.
 *
 * HARD RULES (same discipline as `seo.ts`)
 *  · NOTHING is invented: every value is copy the page already renders, or a
 *    registry value from `data/company.ts`;
 *  · NO `aggregateRating`, NO `review`, NO `offers`/`price` — the company
 *    publishes no rating and displays no price, and a rating without a visible
 *    source is exactly the kind of claim the project forbids;
 *  · NO `areaServed` — that would be a coverage claim the site deliberately
 *    does not make ("we study the logistics and answer on feasibility");
 *  · the `Organization` node is NOT duplicated here: it stays in
 *    `template.html`, now carrying `@id` = `ORGANIZATION_ID`, and route nodes
 *    *reference* it instead of re-declaring it (one entity, no conflict);
 *  · injection escapes `<` so no copy can ever close the script tag.
 */
import { company } from "../data/company";
import type { FaqItem } from "../i18n/types";

export type JsonLdNode = Record<string, unknown>;

const SITE = company.url.replace(/\/+$/, "");

/** Stable identifier of the one Organization entity (declared in template.html). */
export const ORGANIZATION_ID = `${SITE}/#organization`;

/** Absolute URL of an app path — structured data must not carry relative URLs. */
export function absoluteUrl(path: string): string {
  return `${SITE}${path === "/" ? "/" : path}`;
}

function escapeForScript(value: string): string {
  return value.replace(/</g, "\\u003c");
}

export const SCRIPT_ID = "route-jsonld";

/**
 * Write (or clear) the route's own JSON-LD node list. Idempotent: the same
 * payload is not rewritten, so React StrictMode's double effect is a no-op and
 * the head never accumulates duplicate script tags across navigations.
 */
export function applyJsonLd(nodes: JsonLdNode[]): void {
  const existing = document.head.querySelector<HTMLScriptElement>(`script#${SCRIPT_ID}`);
  if (nodes.length === 0) {
    existing?.remove();
    return;
  }
  const payload = nodes.length === 1 ? nodes[0] : nodes;
  const text = escapeForScript(JSON.stringify(payload));
  if (existing) {
    if (existing.textContent !== text) existing.textContent = text;
    return;
  }
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = SCRIPT_ID;
  script.textContent = text;
  document.head.appendChild(script);
}

/* -------------------------------------------------------------------------- */
/* Builders — one per node type used by the routes                             */
/* -------------------------------------------------------------------------- */

/** The ten questions and answers `/contact` renders (C4: the accordion moved
 *  off the landing page, and its `@id` moved with it). */
export function faqPageNode(items: FaqItem[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE}/contact#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** `/services` — the six detail pages, in the order the page lists them. */
export function serviceListNode(
  entries: { name: string; description: string; path: string }[],
): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE}/services#list`,
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(entry.path),
      name: entry.name,
    })),
  };
}

/** One `/services/:slug` page. No offer, no price, no rating, no area served. */
export function serviceNode(input: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`${input.path}#service`),
    url: absoluteUrl(input.path),
    name: input.name,
    description: input.description,
    serviceType: input.serviceType,
    provider: { "@id": ORGANIZATION_ID },
  };
}

/**
 * Breadcrumb trail mirroring the visible one in `PageHeader`.
 *
 * The caller passes the COMPLETE trail, starting with the home crumb — that is
 * the same list `PageHeader` renders (it always prints "Home" first), so the
 * markup and the structured data can never disagree.
 */
export function breadcrumbNode(
  trail: { name: string; path?: string }[],
): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      // The last crumb is the current page: it carries a name, no target.
      ...(index < trail.length - 1 && crumb.path ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };
}
