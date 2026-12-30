/**
 * Opening the project wizard from anywhere.
 *
 * The wizard is mounted once, at the shell level (`WizardHost`), so any button
 * in the site — header, hero, service card, dock, footer — can open it without
 * a route change and without each page mounting its own copy. The handshake is
 * the same pattern `utils/quote.ts` already uses for the prefill: a CustomEvent
 * on `window`, carrying canonical French identifiers only, so the API contract
 * never depends on the language the visitor is reading.
 */
export const WIZARD_EVENT = "fel:wizard";

export type WizardMode = "quote" | "callback";

export type WizardOpenDetail = { mode: WizardMode; service?: string };

/** Open the 8-step project request, optionally with the service pre-selected. */
export function openWizard(service?: string) {
  window.dispatchEvent(
    new CustomEvent<WizardOpenDetail>(WIZARD_EVENT, { detail: { mode: "quote", service } }),
  );
}

/** Open the short "be called back" request (morning / afternoon slot). */
export function openCallback(service?: string) {
  window.dispatchEvent(
    new CustomEvent<WizardOpenDetail>(WIZARD_EVENT, { detail: { mode: "callback", service } }),
  );
}
