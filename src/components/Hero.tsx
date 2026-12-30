import { PhoneCall, MessageCircle } from "lucide-react";
import { company } from "../data/company";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { heroImage } from "../lib/images";
import { IllustrationTag } from "./IllustrationTag";
import { openWizard } from "../utils/wizard";

/**
 * Hero — the survey plate.
 *
 * V14 art direction (docs/upgrade/DESIGN.md). The hero is the one place the
 * page spends boldness, and it opens with what is most characteristic of the
 * subject rather than with a generic banner: a *georeferenced frame*. The
 * photograph sits in a hard 1px ink plate with two opposing registration
 * corners, and the plate's own foot carries a real datum — the company's Plus
 * Code and locality — so the structure encodes information instead of
 * decorating. The headline breaks across the mark's own 45° shear.
 *
 * Removed against the adopted skill's tell list, with evidence:
 *  - five stacked fade-and-slide `Reveal`s (the "per-element entrance" default)
 *    → ONE orchestrated load animation, `.hero-stage` + `data-i`, transform and
 *    opacity only, staggered in CSS, disabled for `prefers-reduced-motion` and
 *    for print, and built on `backwards` fill so the content is visible even
 *    if animations never run;
 *  - the `→` appended to the primary CTA — the label already says what
 *    happens, and the arrow is the most repeated generated tell there is;
 *  - the decorative gradient wash over the image (the caption lives outside it,
 *    so nothing needs a scrim to stay legible);
 *  - the soft drop shadow under the button, against a brand that is one flat
 *    ink with no 3D;
 *  - the uppercase micro-labels on the sector rail and the `PHONE — label`
 *    em-dash meta string.
 *
 * C5: the hero text inventory is now exactly one headline, one short sentence,
 * two buttons and one proof line. The eyebrow is gone — it repeated the
 * services band lede — and the body no longer enumerates all seven poles, which
 * the services band does in full.
 *
 * Untouched, deliberately: `id="accueil"` (a legacy anchor must keep
 * resolving), `aria-label`, every string from the active dictionary, the
 * language-independent registry values, `rc` (never rendered outside the legal
 * notice), the `tel:` and WhatsApp links with their prefills, and the image's
 * intrinsic `width`/`height`, `loading="eager"` and `fetchPriority="high"`.
 */
export default function Hero() {
  const dict = useDict();
  const { hero, place } = dict;

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(
    hero.whatsappMessage,
  )}`;

  return (
    <section
      id="accueil"
      aria-label={hero.aria}
      className="hero-stage relative overflow-hidden bg-paper pb-14 pt-[calc(var(--header-h)+2.5rem)] md:pb-20 md:pt-[calc(var(--header-h)+4rem)] lg:pb-28 lg:pt-[calc(var(--header-h)+6.5rem)]"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-x-12 gap-y-10 px-6 md:gap-y-14 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-7">
          {/* C5 — one proof line above the headline, in the slot the former
              eyebrow occupied. It restates a single existing fact (a retired
              aviation professional supervises the flights) instead of listing
              the services again, which is what the services band is for. */}
          <div data-i="1" className="mb-7 flex items-start gap-3.5">
            <span className="tick-rule mt-[7px] text-signal-600" aria-hidden="true" />
            <p className="max-w-md text-[13.5px] leading-relaxed text-ink-soft sm:text-[14.5px]">
              {hero.proof}
            </p>
          </div>

          <h1
            data-i="2"
            className="font-display text-[clamp(2.3rem,6.4vw,4.35rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-navy-900"
          >
            {/* Each line is its own block, and the whitespace text node between
                them is kept on purpose: JSX drops newline-only gaps, which would
                hand assistive tech and every text extractor one glued word
                ("aériensexploités"). The space collapses to nothing visually
                because both siblings are blocks and the shear is `display:block`. */}
            <span className="block">{hero.titleTop}</span>
            <span className="hero-shear" aria-hidden="true" />{" "}
            <span className="block">{hero.titleBottom}</span>
          </h1>

          <p data-i="3" className="mt-7 max-w-xl text-[16.5px] leading-[1.62] text-ink-soft">
            {hero.body(company)}
          </p>

          <div data-i="4" className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center md:mt-10">
            <button
              type="button"
              onClick={() => openWizard()}
              className="inline-flex w-full min-h-[3.25rem] items-center justify-center bg-navy-900 px-8 py-4 text-[14.5px] font-medium text-white transition-colors duration-200 hover:bg-navy-800 active:translate-y-px sm:w-auto"
            >
              {hero.ctaPrimary}
            </button>
            <Link
              to={PATHS.services}
              className="inline-flex w-full min-h-[3.25rem] items-center justify-center border border-navy-900/30 px-8 py-4 text-[14.5px] font-medium text-navy-900 transition-colors duration-200 hover:border-navy-900 hover:bg-white active:translate-y-px sm:w-auto"
            >
              {hero.ctaSecondary}
            </Link>
          </div>

          <div data-i="5" className="mt-9 border-t border-line pt-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <a
                href={`tel:${company.phoneHref}`}
                className="inline-flex items-baseline gap-2.5 text-[14px] font-medium text-navy-900 transition-colors hover:text-navy-700"
              >
                <PhoneCall size={15} className="self-center text-signal-600" aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {company.phone}
                </span>
                <span className="text-[12.5px] font-normal text-mute">{hero.phoneLabel}</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-[14px] font-medium text-navy-900 transition-colors hover:text-navy-700"
              >
                <MessageCircle size={15} className="text-signal-600" aria-hidden="true" />
                {hero.whatsapp}
              </a>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <figure data-i="3" className="relative">
            <div className="survey-plate">
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-navy-900 sm:aspect-[4/3] lg:aspect-[4/5] lg:min-h-[520px]">
                <img
                  src={heroImage.src}
                  srcSet={heroImage.srcSet}
                  sizes={heroImage.sizes}
                  width={heroImage.width}
                  height={heroImage.height}
                  alt={dict.media.hero}
                  className="h-full w-full object-cover"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
                {/* C7 — licensed stock, not a FEL DRONE mission: say so. */}
                <IllustrationTag label={dict.media.caption} />
              </div>
              {/* The plate's foot: a real datum, not a caption bar. The Plus
                  Code is a Latin identifier and stays LTR inside Arabic. */}
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 bg-white px-4 py-3">
                <span
                  dir="ltr"
                  className="font-display text-[13px] font-semibold tracking-[0.02em] text-navy-900 tabular-nums"
                >
                  {company.plusCode}
                </span>
                <span className="text-[12px] text-mute">{place.placeName}</span>
                <span className="tick-rule text-signal-600" aria-hidden="true" />
              </div>
            </div>
            <figcaption className="mt-3 text-[11.5px] leading-snug text-mute">
              {hero.figcaption}
            </figcaption>
          </figure>
        </div>
      </div>

      <div
        data-i="6"
        className="mx-auto mt-10 max-w-[1400px] border-t border-line px-6 md:mt-16 lg:mt-20 lg:px-12"
      >
        <dl className="grid grid-cols-1 gap-x-10 gap-y-5 py-7 sm:grid-cols-2 md:gap-y-8 md:py-9 lg:grid-cols-4">
          {dict.sectors.map((sector) => (
            <div key={sector.label}>
              <dt className="flex items-center gap-3 text-[13.5px] font-semibold text-navy-900">
                <span className="tick-rule text-signal-600" aria-hidden="true" />
                {sector.label}
              </dt>
              <dd className="mt-2 text-[13px] leading-snug text-ink-soft ps-[54px]">
                {sector.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
