import { CalendarRange, ClipboardList, GraduationCap, Mail, Phone, ShoppingBag, Wrench, type LucideIcon } from "lucide-react";
import { company } from "../data/company";
import { FEATURES } from "../data/features";
import { isServicePublished } from "../data/sections";
import { isRouteLive } from "../data/site";
import { useDict } from "../i18n";
import { Link } from "../router";
import { openWizard } from "../utils/wizard";
import { cn } from "../utils/cn";
import Reveal from "./Reveal";

/**
 * « Que voulez-vous faire ? » — the tiles under the opening (phase 3).
 *
 * Five intents, each one obeying section 0 and the route table:
 *   · a service, and the maintenance intent (our own touch), always open the
 *     project wizard — maintenance only while that service is published;
 *   · renting, buying and training lead to `/location`, `/boutique` and
 *     `/formation`, and appear only when the feature is answered "oui" AND the
 *     route really exists (`isRouteLive`). Today that leaves two tiles; the
 *     other three arrive with their pages, without a line of code here.
 *
 * Under the tiles: the phone line and "write to us", both real — the published
 * number and the published address, no form and no promise of a delay.
 *
 * `variant="compact"` is the same list, tightened to icon + title, for the head
 * of the Prestations, Location, Boutique and Support pages (phases 4 to 7).
 */

const MAINTENANCE_API_VALUE = "Maintenance & diagnostic drone";

type Tile = {
  key: string;
  icon: LucideIcon;
  title: string;
  line: string;
  href?: string;
  service?: string;
};

export default function IntentTiles({ variant = "full" }: { variant?: "full" | "compact" }) {
  const dict = useDict();
  const t = dict.intent;

  const tiles: Tile[] = [
    { key: "service", icon: ClipboardList, title: t.tiles.service.title, line: t.tiles.service.line },
    ...(FEATURES.LOCATION && isRouteLive("/location")
      ? [{ key: "rental", icon: CalendarRange, title: t.tiles.rental.title, line: t.tiles.rental.line, href: "/location" }]
      : []),
    ...(FEATURES.BOUTIQUE && isRouteLive("/boutique")
      ? [{ key: "purchase", icon: ShoppingBag, title: t.tiles.purchase.title, line: t.tiles.purchase.line, href: "/boutique" }]
      : []),
    ...(isServicePublished("maintenance")
      ? [{
          key: "maintenance",
          icon: Wrench,
          title: t.tiles.maintenance.title,
          line: t.tiles.maintenance.line,
          service: MAINTENANCE_API_VALUE,
        }]
      : []),
    ...(FEATURES.FORMATION && isRouteLive("/formation")
      ? [{ key: "training", icon: GraduationCap, title: t.tiles.training.title, line: t.tiles.training.line, href: "/formation" }]
      : []),
  ];

  if (tiles.length === 0) return null;

  if (variant === "compact") {
    return (
      <ul className="flex flex-wrap gap-2.5" role="list" aria-label={t.aria}>
        {tiles.map((tile) => (
          <li key={tile.key}>
            <TileAction tile={tile} compact />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section id="demarches" aria-labelledby="intent-heading" className="border-b border-line bg-white py-8 lg:py-16">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <h2 id="intent-heading" className="font-display text-[1.45rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[1.75rem]">
          {t.title}
        </h2>

        <Reveal>
          <ul
            className="mt-4 grid grid-cols-2 gap-px border border-line bg-line lg:mt-7 lg:grid-cols-3"
            role="list"
            aria-label={t.aria}
          >
            {tiles.map((tile) => (
              <li key={tile.key} className="bg-white">
                <TileAction tile={tile} />
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-0 lg:mt-6">
          <a
            href={`tel:${company.phoneHref}`}
            className="inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
          >
            <Phone size={15} className="text-signal-600" aria-hidden="true" />
            {t.call}
            <span dir="ltr" className="inline-block text-ink-soft">
              {company.phone}
            </span>
          </a>
          <a
            href={`mailto:${company.email}`}
            className="inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
          >
            <Mail size={15} className="text-signal-600" aria-hidden="true" />
            {t.write}
          </a>
        </div>
      </div>
    </section>
  );
}

function TileAction({ tile, compact = false }: { tile: Tile; compact?: boolean }) {
  const Icon = tile.icon;
  const className = cn(
    "flex w-full items-start gap-4 text-start transition-colors duration-200 hover:bg-paper",
    compact
      ? "min-h-11 items-center gap-2.5 border border-line-strong px-4 py-2.5 text-[13px] font-medium text-navy-900 hover:border-navy-900"
      : /* Home: two columns from the phone up, icon above the title below sm,
           so the four tiles take two short rows instead of four tall ones. */
        "h-full flex-col gap-2 px-4 py-4 sm:flex-row sm:gap-4 sm:px-6 sm:py-6 lg:px-7 lg:py-7",
  );
  const inner = (
    <>
      <Icon size={compact ? 15 : 19} className={compact ? "text-navy-900" : "mt-0.5 shrink-0 text-signal-600"} aria-hidden="true" />
      <span className="min-w-0">
        <span
          className={cn(
            "block font-display leading-snug font-medium tracking-tight text-navy-900",
            compact ? "text-[13px]" : "text-[0.95rem] sm:text-[1.02rem]",
          )}
        >
          {tile.title}
        </span>
        {compact ? null : <span className="mt-1 block text-[12.5px] leading-snug text-ink-soft sm:mt-1.5 sm:text-[13px] sm:leading-relaxed">{tile.line}</span>}
      </span>
    </>
  );

  if (tile.href) {
    return (
      <Link to={tile.href} className={className}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={() => openWizard(tile.service)} className={className}>
      {inner}
    </button>
  );
}
