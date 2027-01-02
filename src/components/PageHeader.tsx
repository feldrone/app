import type { ReactNode } from "react";
import { Link } from "../router";
import { useDict } from "../i18n";
import { cn } from "../utils/cn";

/**
 * Shared masthead for the V12 route pages: breadcrumb, eyebrow, single H1 and
 * the page lede. Keeping one component means every route opens with the same
 * rhythm — the same measure, the same type scale, the same clearance under the
 * fixed header — instead of each page inventing its own top block.
 *
 * V14: the eyebrow keeps the tick rule instead of the dash + tracked capitals,
 * and the H1 joins the one type scale the whole site now uses
 * (clamp 2rem → 3.1rem, semibold, -0.03em) so a route page opens with the same
 * voice as the landing hero rather than a smaller, lighter cut.
 */
export default function PageHeader({
  eyebrow,
  title,
  lede,
  crumbs,
  children,
  tone = "light",
  className,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  /** Extra breadcrumb steps after "Home" (label + path). */
  crumbs?: { label: string; to?: string }[];
  children?: ReactNode;
  tone?: "light" | "paper";
  className?: string;
}) {
  const dict = useDict();

  return (
    <header
      className={cn(
        "border-b border-line pt-[calc(var(--header-h)+3rem)] pb-14 lg:pt-[calc(var(--header-h)+4.5rem)] lg:pb-20",
        tone === "light" ? "bg-white" : "bg-paper",
        className,
      )}
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <nav aria-label={dict.routes.common.breadcrumb} className="mb-8">
          <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-mute">
            <li>
              <Link to="/" className="transition-colors hover:text-navy-900">
                {dict.routes.common.home}
              </Link>
            </li>
            {crumbs?.map((crumb) => (
              <li key={crumb.label} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
                {crumb.to ? (
                  <Link to={crumb.to} className="transition-colors hover:text-navy-900">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-4xl">
          <p className="flex flex-wrap items-center gap-3 text-[13px] leading-snug font-medium text-navy-700">
            <span className="tick-rule text-signal-600" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="mt-5 font-display text-[clamp(2rem,4.4vw,3.1rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-navy-900">
            {title}
          </h1>
          {lede && <p className="mt-6 max-w-3xl text-[15.5px] leading-relaxed text-ink-soft sm:text-[16.5px]">{lede}</p>}
          {children}
        </div>
      </div>
    </header>
  );
}
