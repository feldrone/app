import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { cn } from "../utils/cn";

/**
 * Shared editorial section heading — one tick-rule label, one display
 * headline, one lede. `tone="navy"` inverts it for the dark bands so every
 * section header in the system stays cohesive.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). Eleven sections reuse this
 * component, so it carried the single most repeated piece of generic chrome on
 * the site: a tracked-out ALL-CAPS eyebrow above every heading, preceded by a
 * decorative dash. The label is now sentence case at 13px with a *tick rule* —
 * the survey scale bar that is this brand's own device — and the headline grows
 * into a real display cut (clamp 1.8rem → 2.75rem, tighter tracking) so
 * hierarchy comes from scale contrast rather than from letter-spacing.
 *
 * Unchanged: the props, the `id` wiring for `aria-labelledby`, the `Reveal`
 * wrapper and every string, which still comes from the active dictionary.
 */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  lede,
  tone = "light",
  className,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "light" | "navy";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Reveal className={cn("max-w-2xl", className)}>
      <p
        className={cn(
          "mb-4 flex flex-wrap items-center gap-3 text-[13px] leading-snug font-medium md:mb-6",
          tone === "navy" ? "text-signal-500" : "text-navy-700",
        )}
      >
        <span className={cn("tick-rule", tone === "navy" ? "text-signal-500" : "text-signal-600")} aria-hidden="true" />
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "font-display text-[clamp(1.8rem,3.1vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.022em]",
          tone === "navy" ? "text-white" : "text-navy-900",
        )}
      >
        {title}
      </h2>
      {lede && (
        <p
          className={cn(
            "mt-4 max-w-xl text-[16.5px] leading-[1.62] md:mt-6",
            tone === "navy" ? "text-white/70" : "text-ink-soft",
          )}
        >
          {lede}
        </p>
      )}
      {children}
    </Reveal>
  );
}
