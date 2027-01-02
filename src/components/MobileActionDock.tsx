import { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";
import { useRouter } from "../router";
import { PATHS } from "../router/routes";
import { openWizard } from "../utils/wizard";
import { company } from "../data/company";
import { useDict } from "../i18n";
import { cn } from "../utils/cn";

/**
 * Persistent small-screen action dock (V13 — competitive upgrade).
 *
 * THE PROBLEM IT SOLVES
 * Below `xl` the header rail collapses into a burger sheet, so on a phone the
 * "Demander un devis" button — the site's only conversion action — is *inside a
 * menu the visitor has to open first*. The competitor never lets its quote
 * action leave the viewport (its `#modal20` trigger is repeated in almost every
 * section). This dock gives FEL DRONE the same always-one-tap reach without a
 * modal, without a new dependency and without touching the header.
 *
 * WHY IT CANNOT BREAK ANYTHING
 *  · stacking order does the state sharing: the dock sits at `z-30`, the mobile
 *    sheet at `z-40` and the header at `z-50`, so when the sheet opens it
 *    paints over the dock and takes the pointer events — the sheet's own big
 *    CTA is never duplicated by a floating one underneath it. No prop drilling,
 *    no shared context, no change to `Header.tsx`.
 *  · hidden from `lg` up (`lg:hidden`), where the header rail already carries
 *    the CTA, so desktop is untouched;
 *  · `no-print`, and its footer clearance rule is `@media screen`-scoped, so
 *    the print stylesheet keeps its clean document rendering;
 *  · safe-area aware (`env(safe-area-inset-bottom)`) for notched/rounded
 *    devices, matching the global guard already in `index.css`;
 *  · on `/devis` and `/contact` the primary action scrolls to the mounted form
 *    (`#quote-form`) instead of re-navigating to the route the visitor is
 *    already on — no duplicate history entry, no lost scroll position.
 *  · both controls clear 48 px of height (WCAG 2.5.8 target size).
 *
 * Labels come from the dictionary (`nav.cta`, `routes.common.phoneCta`), so the
 * dock is FR / EN / AR and mirrors correctly in RTL through logical utilities.
 */
export default function MobileActionDock() {
  const dict = useDict();
  /* Phase 1 — the dock no longer navigates or hunts for an in-page form: the
     request journey is a dialog mounted once at shell level, so the button
     behaves the same on every route, including `/devis` itself. */
  const goToForm = () => openWizard();
  const { path } = useRouter();

  /* Phase 12 — while a form field has focus the dock steps aside: with the
     virtual keyboard open it rode just above it and hid the field being filled
     (typically the consent box at the end of a form). It comes back on blur. */
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el: EventTarget | null) =>
      /* Fields of a dialog do not count: the dialog already covers the dock,
         and an inert dock would refuse the focus the dialog hands back to it
         on Échap (its button is often the opener). */
      el instanceof HTMLElement &&
      el.matches("input, textarea, select, [contenteditable='true']") &&
      !el.closest("[role='dialog']");
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = (e: FocusEvent) => {
      if (!isField(e.relatedTarget)) setTyping(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  /* `/admin` is the owner's private register: no public quote / call actions. */
  if (path === PATHS.admin) return null;

  return (
    <nav
      aria-label={dict.nav.dockAria}
      data-mobile-dock=""
      aria-hidden={typing || undefined}
      inert={typing || undefined}
      className={cn(
        "no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/97 backdrop-blur-sm transition-transform duration-200 lg:hidden",
        "pb-[env(safe-area-inset-bottom)]",
        typing && "translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-[1400px] items-stretch gap-3 px-4 py-2.5">
        <button
          type="button"
          onClick={goToForm}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-navy-900 px-4 text-[13.5px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px"
        >
          {dict.nav.cta}
        </button>
        <a
          href={`tel:${company.phoneHref}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 border border-line-strong px-5 text-[13.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
        >
          <PhoneCall size={15} className="text-signal-600" aria-hidden="true" />
          {dict.routes.common.phoneCta}
        </a>
      </div>
    </nav>
  );
}
