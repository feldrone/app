import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useDict } from "../i18n";

/**
 * Demonstration — example deliverables.
 * Every specimen still states that it is a demonstration example and not the
 * output of a client mission; no fictional work is presented as a real client
 * project.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2). Four identical white cards,
 * each with an `01`-style badge, an ALL-CAPS badge, a dashed placeholder box
 * and the same twelve-word disclaimer repeated four times, was the most
 * templated block on the page. It is now a **specimen sheet**: each deliverable
 * gets an empty survey plate — the same measured frame the hero photograph
 * sits in, left deliberately unexposed because the media has not been supplied
 * yet — with its label, title and description under it. The frame is the
 * honesty device instead of a dashed box saying "pending".
 *
 * The per-item demonstration statement stays in every `desc` (all three
 * languages), and the fuller `disclaimer` is now set once for the sheet rather
 * than four times: same disclosure, half the repetition.
 *
 * V11: headings, disclaimers and the projects block come from the dictionary,
 * so the honesty statements are never left in French inside EN or AR.
 */
export default function Demonstration() {
  const dict = useDict();
  const t = dict.demonstration;

  return (
    <section
      id="demonstration"
      aria-labelledby="demonstration-heading"
      className="bg-paper py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <SectionHeading
          id="demonstration-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          lede={t.lede}
          className="mb-14 lg:mb-20"
        />

        <Reveal>
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:gap-x-10">
            {t.items.map((item) => (
              <article key={item.slug} className="group">
                {/* The unexposed plate: the frame is ready, the media is not. */}
                <div className="survey-plate aspect-[16/10] w-full">
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-paper transition-colors duration-500 group-hover:bg-white">
                    <span className="tick-rule text-signal-600" aria-hidden="true" />
                    <span className="text-[12px] text-mute">{t.mediaPending}</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <span className="datum" aria-hidden="true" />
                  <span className="text-[11.5px] font-semibold text-signal-600">{t.badge}</span>
                </div>
                <h3 className="mt-2.5 font-display text-[18px] leading-snug font-semibold tracking-[-0.015em] text-navy-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-md text-[13.5px] leading-relaxed text-ink-soft">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <p className="mt-12 max-w-3xl border-t border-line pt-6 text-[11.5px] leading-relaxed text-mute">
            {t.disclaimer}
          </p>
        </Reveal>

        {/* Projects — truthful */}
        <Reveal>
          <div className="mt-16 border border-line bg-white p-8 lg:p-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-navy-900">
                {t.projectsTitle}
              </h3>
              <span className="inline-flex items-center gap-2.5 text-[12px] font-semibold text-signal-600">
                <span className="tick-rule" aria-hidden="true" />
                {t.projectsBadge}
              </span>
            </div>
            <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.62] text-ink-soft">
              {t.projectsText}
            </p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-mute">{t.projectsNote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
