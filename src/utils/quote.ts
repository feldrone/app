/**
 * Cross-component handshake for the quote flow.
 *
 * Phase 1 moved the request journey into `components/ProjectWizard.tsx`, opened
 * from anywhere through `utils/wizard.ts`. What remains here is the prefill
 * handshake the flat form still listens to, because that form is still mounted
 * on the landing page and on `/contact`:
 *
 *  · `PREFILL_EVENT` (V11): a CustomEvent, used when the form is mounted on the
 *    same page (the service cards on the home page scroll down to it).
 *  · `PENDING_SERVICE_KEY` (V12): the same intent across a route change — the
 *    value travels in sessionStorage and is consumed on mount. `/devis` now
 *    reads it to pre-select step 1 of the wizard.
 *
 * Both carry canonical French identifiers only, so the API contract is
 * untouched no matter which language the visitor is reading.
 */

export const PREFILL_EVENT = "fel:prefill-service";
export const PENDING_SERVICE_KEY = "fel-drone:pending-service";

import { PATHS, servicePath } from "../router/routes";

export { PATHS, servicePath };
