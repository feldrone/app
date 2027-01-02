import { ShieldCheck, ShieldOff } from "lucide-react";
import type { Drone } from "../data/fleet";
import { useDict } from "../i18n";
import { Link } from "../router";
import { IllustrationTag } from "./IllustrationTag";
import { cn } from "../utils/cn";

/**
 * One rental card (phase 6) — name, badge, price, deposit, category, insurance.
 *
 * Every value that is not supplied is not drawn: no price means no price line
 * (never "sur demande" dressed as a figure, never 0), no image means the frame
 * stays empty of photography, and the badge appears only when the drone carries
 * one. The name comes from the dictionary when the owner supplied copy for this
 * id, and from the data's canonical label otherwise (the development examples).
 */
export default function DroneCard({ drone }: { drone: Drone }) {
  const dict = useDict();
  const t = dict.rental;
  const copy = t.drones[drone.id];
  const name = copy?.name ?? drone.label;
  const locale = dict.locale.tag;
  const price =
    drone.pricePerDay === null
      ? null
      : `${new Intl.NumberFormat(locale).format(drone.pricePerDay)} ${dict.routes.prestations.currency}`;

  return (
    <article
      className={cn(
        "flex h-full flex-col bg-white transition-colors duration-300 hover:bg-paper",
        drone.badge === "unavailable" && "opacity-70",
      )}
    >
      {drone.image ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
          <img
            src={drone.image.src}
            srcSet={drone.image.srcSet}
            sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 29vw"
            width={drone.image.width}
            height={drone.image.height}
            alt={drone.image.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <IllustrationTag label={dict.media.caption} />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-7 lg:p-8">
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11.5px] font-medium text-mute">{t.categories[drone.category] ?? drone.category}</p>
          {drone.badge ? (
            <span
              className={cn(
                "border px-2.5 py-1 text-[11px] font-semibold",
                drone.badge === "unavailable"
                  ? "border-line-strong text-mute"
                  : "border-signal-600/40 text-signal-700",
              )}
            >
              {t.badges[drone.badge]}
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 font-display text-[1.15rem] leading-snug font-medium tracking-tight text-navy-900">
          <Link to={`/location/${drone.id}`} className="transition-colors hover:text-navy-700">
            {name}
          </Link>
        </h3>
        {copy?.tagline ? <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{copy.tagline}</p> : null}

        <dl className="mt-5 border-t border-line">
          {price ? (
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
              <dt className="text-[12px] text-mute">{t.priceLabel}</dt>
              <dd className="font-display text-[13.5px] font-semibold text-navy-900 tabular-nums">
                <span dir="ltr" className="inline-block">{price}</span>
                <span className="ms-1 text-[11.5px] font-normal text-mute">{t.perDay}</span>
              </dd>
            </div>
          ) : null}
          {drone.deposit !== null ? (
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
              <dt className="text-[12px] text-mute">{t.depositLabel}</dt>
              <dd className="text-[13px] text-ink tabular-nums">
                <span dir="ltr" className="inline-block">
                  {new Intl.NumberFormat(locale).format(drone.deposit)} {dict.routes.prestations.currency}
                </span>
              </dd>
            </div>
          ) : null}
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-[12px] text-mute">{drone.insurance ? t.insuranceIncluded : t.insuranceNotIncluded}</dt>
            <dd>
              {drone.insurance ? (
                <ShieldCheck size={16} className="text-signal-700" aria-hidden="true" />
              ) : (
                <ShieldOff size={16} className="text-mute" aria-hidden="true" />
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-7">
          <Link
            to={`/location/${drone.id}`}
            className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
          >
            {t.detailCta}
          </Link>
        </div>
      </div>
    </article>
  );
}
