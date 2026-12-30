import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { industryItems, serviceOf, type PrestationItem } from "../data/prestations";
import { useDict } from "../i18n";
import { openWizard } from "../utils/wizard";

/**
 * The industry catalogue on `/services` (phase 4).
 *
 * Same data as the sector pages (`src/data/prestations.ts`), so there is one
 * list to keep and no second wording. Capability I (industrial inspection) is
 * answered "non" in section 0, so `industryItems()` is empty and **nothing is
 * rendered** — no heading, no empty frame, no "coming soon" line. Switching
 * `INSPECTION_INDUSTRIELLE` to true brings the band back with its seven items.
 *
 * Each item opens a short window (not a route change) carrying the item's name
 * and "Demander un devis", which hands over to the project wizard pre-filled
 * with the canonical service. The window traps focus, closes on Escape and on an
 * outside click, and returns focus to the item that opened it.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function IndustryCatalogue() {
  const dict = useDict();
  const items = industryItems();
  const [open, setOpen] = useState<PrestationItem | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const node = panel.current;
    const previous = opener.current;
    const focusables = node ? Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
    focusables[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(null);
        return;
      }
      if (event.key !== "Tab" || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !node?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (node && !node.contains(event.target as Node)) setOpen(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
      previous?.focus();
    };
  }, [open]);

  if (items.length === 0) return null;

  const dialog: ReactNode = open ? (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/45 p-5">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="industry-dialog-title"
        className="w-full max-w-md border border-line bg-white p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="industry-dialog-title" className="font-display text-[1.15rem] leading-snug font-medium text-navy-900">
            {dict.prestations.items[open.id]}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label={dict.wizard.close}
            className="-me-2 -mt-2 shrink-0 p-2 text-mute transition-colors hover:text-navy-900"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink-soft">
          {dict.prestations.sectors["industrie-logistique"].lede}
        </p>
        <button
          type="button"
          onClick={() => {
            const service = serviceOf(open);
            setOpen(null);
            openWizard(service);
          }}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center bg-navy-900 px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
        >
          {dict.routes.common.quoteCta}
        </button>
      </div>
    </div>
  ) : null;

  return (
    <>
      <section aria-labelledby="industry-heading" className="border-t border-line bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="industry-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {dict.prestations.sectors["industrie-logistique"].name}
          </h2>
          <ul className="mt-7 flex flex-wrap gap-2.5" role="list">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setOpen(item);
                  }}
                  className="inline-flex min-h-11 items-center border border-line-strong bg-white px-4 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                >
                  {dict.prestations.items[item.id]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {dialog}
    </>
  );
}
