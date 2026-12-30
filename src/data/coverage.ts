/**
 * FEL DRONE — coverage (phase 4).
 *
 * The wilayas the owner answered in section 0, and nothing else: no neighbouring
 * wilaya is added "because it is close", no local landmark, client or project is
 * invented for a zone page. Each entry produces one `/zones/[slug]` page whose
 * only content is the published catalogue and the real contact channels.
 */
import { FEATURES } from "./features";

export type CoverageZone = { name: string; slug: string };

/** URL slug for a wilaya name: ASCII, lowercase, dashes ("El Tarf" → "el-tarf"). */
export function wilayaSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const COVERAGE: CoverageZone[] = FEATURES.WILAYAS.map((name) => ({ name, slug: wilayaSlug(name) }));

export function coverageBySlug(slug: string): CoverageZone | null {
  return COVERAGE.find((zone) => zone.slug === slug) ?? null;
}

/** True when the company serves at least one wilaya. */
export const hasCoverage = (): boolean => COVERAGE.length > 0;
