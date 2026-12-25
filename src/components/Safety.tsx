import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useDict } from "../i18n";
import { safetyImage } from "../lib/images";
import { IllustrationTag } from "./IllustrationTag";

/**
 * Operational standards — the single intentional dark band on the page, used
 * as a register change, not as an aesthetic. Claims stay strictly at the level
 * the owner's inputs verify: plan-before-fly and structured supervision. The
 * certified-pilot row is gone (A2 — `PILOT_CERTIFICATE` is empty) and comes back
 * only with the certificate's exact reference; `scripts/check-i18n.mjs` now fails
 * on any claim of a certified or licensed pilot in the three dictionaries, so
 * this comment cannot drift back into describing one.
 * Imagery is UAV ground operations.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). The `S.1 / S.2` references
 * stay: in a safety document those are clause designations that can be pointed
 * at, not an invented order — and they were renumbered when the third row left,
 * so the band reads S.1 then S.2 with no gap. What goes is the gradient wash over the
 * photograph — the caption now sits under the frame instead of on top of it, so
 * the image needs no scrim to stay legible — and the frame itself becomes the
 * survey plate in its dark variant, which keeps the device a system. The three
 * staggered reveals collapse into one.
 *
 * V11: standards and captions come from the active dictionary.
 */
export default function Safety() {
  const dict = useDict();
  const t = dict.safety;

  return (
    <section
      id="securite"
      aria-labelledby="safety-heading"
      className="relative overflow-hidden bg-navy-900 py-16 text-white md:py-32 lg:py-44"
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <SectionHeading
              id="safety-heading"
              eyebrow={t.eyebrow}
              tone="navy"
              title={t.title}
              lede={t.lede}
            />

            <Reveal>
            <dl className="mt-8 border-b border-white/15 md:mt-12">
              {t.standards.map((item) => (
                  <div key={item.n} className="grid grid-cols-[4.25rem_1fr] gap-x-6 border-t border-white/15 py-4 md:py-6">
                    <dt className="font-display text-[15px] font-medium tracking-wide text-signal-500">
                      <span dir="ltr">{item.n}</span>
                    </dt>
                    <dd>
                      <p className="text-[15.5px] font-semibold tracking-tight text-white">{item.label}</p>
                      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/70">{item.detail}</p>
                    </dd>
                  </div>
              ))}
            </dl>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal className="h-full">
              <figure className="relative h-full">
                <div className="survey-plate survey-plate--inverse h-full">
                  <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-[4/5] lg:h-full lg:min-h-[420px]">
                    <img
                      src={safetyImage.src}
                      srcSet={safetyImage.srcSet}
                      sizes={safetyImage.sizes}
                      width={safetyImage.width}
                      height={safetyImage.height}
                      alt={dict.media.safety}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    {/* C7 — the same rule inside the dark band, on the inverse tone. */}
                    <IllustrationTag label={dict.media.caption} tone="inverse" />
                  </div>
                </div>
                <figcaption className="mt-3 text-[12.5px] leading-snug text-white/70">
                  {t.figcaption}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
