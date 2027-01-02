/**
 * FEL DRONE — the legal documents (phase 10).
 *
 * **Not one clause here is written by the site.** The four documents the spec
 * names — CGU, CGV, the rental conditions and the withdrawal form — are
 * templates: a slug, a title key, and `text: null`. While the text is null the
 * document does not exist as far as the visitor is concerned: no route, no
 * footer link, no sitemap entry, and an old address answers with the nearest
 * live page. Inventing terms of sale for a company that has not supplied them
 * would be the one thing this project must never do.
 *
 * To publish one, the owner supplies the text (or a PDF) and it goes here:
 *
 *   export const TERMS: LegalDocument = {
 *     id: "terms",
 *     slug: "cgu",
 *     text: "… the owner's own wording …",
 *     pdf: null,
 *     updatedAt: "2027-01-15",
 *   };
 *
 * `text` and `pdf` are alternatives: a scanned or signed PDF is as good as
 * typeset text, and the page renders whichever exists (both is fine — the PDF
 * link is added under the text).
 */

export type LegalDocument = {
  /** Stable id — the key of `dict.legal.documents[id]`. */
  id: "terms" | "sale" | "rental" | "withdrawal";
  /** URL fragment: `/cgu`, `/cgv`, `/conditions-location`, `/renonciation`. */
  slug: string;
  /** The owner's own text. Null = the document is not published. */
  text: string | null;
  /** A supplied PDF, when the document exists as a file rather than as text. */
  pdf: string | null;
  /** Date of the version the owner supplied — never inferred, never today's. */
  updatedAt: string | null;
};

/** Conditions générales d'utilisation — not supplied. */
export const TERMS: LegalDocument = { id: "terms", slug: "cgu", text: null, pdf: null, updatedAt: null };

/** Conditions générales de vente — not supplied. */
export const SALE_TERMS: LegalDocument = { id: "sale", slug: "cgv", text: null, pdf: null, updatedAt: null };

/** Conditions de location — not supplied. `RENTAL_CONDITIONS_URL` in
 *  `src/data/fleet.ts` stays null for the same reason. */
export const RENTAL_TERMS: LegalDocument = { id: "rental", slug: "conditions-location", text: null, pdf: null, updatedAt: null };

/** « Renoncer au contrat » — the withdrawal form (`type: withdrawal`), which
 *  asks for the reference of the request it withdraws. Not supplied. */
export const WITHDRAWAL: LegalDocument = { id: "withdrawal", slug: "renonciation", text: null, pdf: null, updatedAt: null };

/** Every legal document, in the order the footer lists them. */
export const LEGAL_DOCUMENTS: LegalDocument[] = [TERMS, SALE_TERMS, RENTAL_TERMS, WITHDRAWAL];

/** A document is published only when the owner supplied text or a file. */
export const isDocumentPublished = (document: LegalDocument): boolean =>
  (document.text !== null && document.text.trim().length > 0) || (document.pdf !== null && document.pdf.trim().length > 0);

/** The documents `/mentions-legales`-adjacent routes and the footer may show. */
export const publishedLegalDocuments = (): LegalDocument[] => LEGAL_DOCUMENTS.filter(isDocumentPublished);

/** One document by slug, only if it is published — null otherwise. */
export const legalDocumentBySlug = (slug: string): LegalDocument | null =>
  LEGAL_DOCUMENTS.find((document) => document.slug === slug && isDocumentPublished(document)) ?? null;

/** Slugs of the published documents, for `allPaths()` and the sitemap. */
export const legalSlugs = (): string[] => publishedLegalDocuments().map((document) => document.slug);

/** True as soon as one legal document exists — used by the footer column. */
export const hasLegalDocuments = (): boolean => publishedLegalDocuments().length > 0;
