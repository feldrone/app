import { company } from "../data/company";

/**
 * Display name of a wilaya in the current language. The stored value (and the
 * URL slug, and the value sent to the API) stays the canonical Latin name;
 * only the company's own wilaya has a localized name in the dictionary
 * (`place.city`: « El Tarf » / « الطارف »).
 */
export function wilayaName(name: string, localizedCity: string): string {
  return name === company.city ? localizedCity : name;
}
