import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useDict } from "../i18n";
import { controlImage } from "../lib/images";
import { IllustrationTag } from "./IllustrationTag";

/**
 * Capability statement — two disciplines, one standard of execution.
 * The grayscale shot of a ground station in the field anchors the discipline
 * claim visually — the operator's hands, not an aircraft type, carry the
 * credibility.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). Three principles are not a
 * sequence, so the `01 / 02 / 03` markers came off: numbering content that has
 * no order is one of the tells the adopted skill names explicitly. They are now
 * a ruled definition list — term on the left, statement on the right — which is
 * what they are, and the field photograph sits in the same survey plate as the
 * hero so the device reads as a system rather than a one-off. The dictionary's
 * `n` values are untouched; they are simply no longer presented as an order
 * that does not exist.
 *
 * V11: copy and alternative text come from the active dictionary.
 */
export default function Expertise() {
  const dict = useDict();
  const t = dict.expertise;
  const principles = t.principles;

  return (
    <section id="expertise" aria-labelledby="expertise-heading" className="bg-white py-16 md:py-32 lg:py-44">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Image — offset, editorial framing */}
          <div className="lg:col-span-5 lg:col-start-1">
            <Reveal>
              <figure className="lg:me-10">
                <div className="survey-plate">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900 md:aspect-[4/5]">
                    <img
                      src={controlImage.src}
                      srcSet={controlImage.srcSet}
                      sizes={controlImage.sizes}
                      width={controlImage.width}
                      height={controlImage.height}
                      alt={dict.media.control}
                      className="h-full w-full object-cover grayscale"
                      loading="lazy"
                      decoding="async"
                    />
                    {/* C7 — the picture illustrates the control station; it is not one of
                        our operators. */}
                    <IllustrationTag label={dict.media.caption} />
                  </div>
                </div>
                <figcaption className="mt-4 max-w-xs text-[13px] leading-relaxed text-mute">
                  {t.figcaption}
                </figcaption>
              </figure>
            </Reveal>
          </div>

          {/* Text column */}
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-4">
            <SectionHeading
              id="expertise-heading"
              eyebrow={t.eyebrow}
              title={t.title}
              lede={t.lede}
            />

            <Reveal>
              <dl className="mt-8 border-t border-line md:mt-12">
                {principles.map((p) => (
                  <div
                    key={p.title}
                    className="grid grid-cols-1 gap-x-8 gap-y-2 border-b border-line py-5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] md:py-7"
                  >
                    <dt className="font-display text-[16.5px] leading-snug font-semibold tracking-[-0.01em] text-navy-900">
                      {p.title}
                    </dt>
                    <dd className="max-w-lg text-[15px] leading-[1.62] text-ink-soft">{p.text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
