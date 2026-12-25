import { cn } from "../utils/cn";

/**
 * C7 — every photograph on this site is licensed stock imagery, not a FEL DRONE
 * mission. Each one therefore carries a discreet tag saying so: a visitor must
 * never mistake an illustration for our own work, our fleet, or a client site.
 * The claim sits next to the picture it qualifies, in every language.
 *
 * The tag overlays the plate instead of adding a line under it, so it costs no
 * layout height — the landing page works against a screen budget (C4) — and it
 * keeps the plate's own language: square corners, one hairline border, existing
 * tokens only. `tone` picks which side of the plate it sits on, nothing else.
 */
type Props = {
  /** Localised label, from `dict.media.caption`. */
  label: string;
  /** `paper` over a light plate, `inverse` inside the dark safety band. */
  tone?: "paper" | "inverse";
  className?: string;
};

export function IllustrationTag({ label, tone = "paper", className }: Props) {
  return (
    <span
      data-illustration-tag=""
      className={cn(
        "pointer-events-none absolute bottom-2 start-2 z-10 border px-2 py-1 text-[10.5px] leading-none font-medium tracking-[0.01em]",
        tone === "inverse" ? "border-white/20 bg-navy-900/80 text-white/70" : "border-line bg-paper/85 text-mute",
        className,
      )}
    >
      {label}
    </span>
  );
}
