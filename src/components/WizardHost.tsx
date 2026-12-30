import { useEffect, useState } from "react";
import CallbackModal from "./CallbackModal";
import ProjectWizard from "./ProjectWizard";
import { WIZARD_EVENT, type WizardOpenDetail } from "../utils/wizard";

/**
 * `WizardHost` — the single mount point for the request dialogs.
 *
 * Mounted once in the shell (`src/App.tsx`), it listens for the `fel:wizard`
 * event that any button in the site dispatches through `utils/wizard.ts`, and
 * opens either the 8-step project wizard or the short callback modal. Keeping
 * one host means one dialog in the DOM, one scroll lock, one focus return —
 * and a CTA in the footer behaves exactly like the same CTA in the hero.
 */
export default function WizardHost() {
  const [quote, setQuote] = useState<{ open: boolean; service?: string }>({ open: false });
  const [callback, setCallback] = useState<{ open: boolean; service?: string }>({ open: false });

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<WizardOpenDetail>).detail;
      if (detail?.mode === "callback") {
        setQuote({ open: false });
        setCallback({ open: true, service: detail.service });
      } else {
        setCallback({ open: false });
        setQuote({ open: true, service: detail?.service });
      }
    };
    window.addEventListener(WIZARD_EVENT, onOpen);
    return () => window.removeEventListener(WIZARD_EVENT, onOpen);
  }, []);

  return (
    <>
      <ProjectWizard open={quote.open} initialService={quote.service} onClose={() => setQuote({ open: false })} />
      <CallbackModal open={callback.open} initialService={callback.service} onClose={() => setCallback({ open: false })} />
    </>
  );
}
