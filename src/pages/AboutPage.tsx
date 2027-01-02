import { Building2, ScrollText } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { openWizard } from "../utils/wizard";
import Reveal from "../components/Reveal";
import Safety from "../components/Safety";
import Method from "../components/Method";
import Expertise from "../components/Expertise";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { company } from "../data/company";
import { publishedServices } from "../data/sections";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";

/**
 * `/a-propos` — company, leadership, flight safety and expertise.
 *
 * Content is strictly the verified V11/V10 material: the three shareholders and
 * their functions, Amine's note kept exactly as approved (« Étudiant en
 * informatique. »), the registry identifiers from `data/company.ts`, and the
 * declared activities. No invented history, no biographies, no qualifications.
 */
export default function AboutPage() {
  const dict = useDict();
  const t = dict.routes.about;
  const c = dict.routes.common;
  const legal = dict.legal;
  const leadership = dict.leadership;
  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.about,
    // V13 — the route states its own position in the site: the same
    // trail PageHeader prints below (Home › this page).
    jsonLd: [
      breadcrumbNode([
        { name: dict.routes.common.home, path: "/" },
        { name: t.title },
      ]),
    ],
  });

  const activities =
    legal.activitiesList.length > 1
      ? `${legal.activitiesList.slice(0, -1).join(", ")} ${legal.activitiesJoin} ${legal.activitiesList[legal.activitiesList.length - 1]}`
      : legal.activitiesList[0];

  // B5: this grid is two columns from `sm` up, so an odd number of services
  // left the last row half empty — and because the hairlines are drawn with
  // `gap-px` over a `bg-line` wrapper, that hole showed as a grey block. The
  // final cell spans the row instead, which closes the grid for any count.
  /* C6 — read the published list, so a withdrawn service can never be named
     here even if one of the primary poles were ever gated. */
  const primaryServices = publishedServices(dict).filter((s) => s.priority === "primary");
  const lastCellSpans = primaryServices.length % 2 === 1;

  const facts: { term: string; value: React.ReactNode }[] = [
    { term: legal.denomination, value: company.legalName },
    { term: legal.legalForm, value: legal.legalFormValue },
    { term: legal.rc, value: <><span>{legal.rcPrefix} </span><bdi>{company.rc}</bdi></> },
    { term: legal.seat, value: dict.place.seatLine },
    { term: legal.gerant, value: company.gerant },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.title}
        lede={t.lede}
        crumbs={[{ label: t.title }]}
      />

      {/* B5: this section had only bottom padding, so it butted straight against
          the header's `pb-14`. ContactPage's equivalent band is `py-20 lg:py-24`;
          matching it restores the same gap on both sides. */}
      <section aria-labelledby="about-company-heading" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <h2 id="about-company-heading" className="flex items-center gap-3 font-display text-[1.4rem] font-medium tracking-tight text-navy-900">
                <Building2 size={20} className="text-signal-600" aria-hidden="true" />
                {t.companyTitle}
              </h2>
              <p className="mt-6 text-[15.5px] leading-relaxed text-ink-soft">{t.companyBody}</p>

              <ul className="mt-10 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2">
                {primaryServices.map((service, index) => (
                  <li
                    key={service.slug}
                    className={
                      lastCellSpans && index === primaryServices.length - 1
                      ? "bg-paper p-6 sm:col-span-2"
                      : "bg-paper p-6"
                    }
                  >
                    <span className="index-row__n font-display text-[13px] font-semibold">{service.index}</span>
                    <span className="mt-3 block text-[14.5px] leading-snug font-medium tracking-tight text-navy-900">{service.title}</span>
                    <span className="mt-2 block text-[12.5px] leading-snug text-mute">{service.tag}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <h2 className="flex items-center gap-3 font-display text-[1.4rem] font-medium tracking-tight text-navy-900">
                <ScrollText size={20} className="text-signal-600" aria-hidden="true" />
                {t.factsTitle}
              </h2>
              <dl className="mt-6 border-t border-line">
                {facts.map((fact) => (
                  <div key={fact.term} className="border-b border-line py-5">
                    <dt className="text-[12px] font-medium text-mute">{fact.term}</dt>
                    <dd className="mt-1.5 text-[14px] leading-relaxed text-ink">{fact.value}</dd>
                  </div>
                ))}
                <div className="border-b border-line py-5">
                  <dt className="text-[12px] font-medium text-mute">{legal.activities}</dt>
                  <dd className="mt-1.5 text-[14px] leading-relaxed text-ink">{activities}</dd>
                </div>
              </dl>
              <Link
                to={PATHS.contact}
                className="mt-8 inline-flex items-center gap-2 text-[13.5px] font-medium text-navy-900"
              >
                {c.contactCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* C4 — `id="direction"` moved here with the content. The landing page no
          longer carries a leadership band, and this section already held the
          complete one, so the legacy anchor resolves where the section lives
          now: /a-propos#direction. */}
      <section id="direction" aria-labelledby="about-leadership-heading" className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <p className="flex flex-wrap items-center gap-3 text-[13px] leading-snug font-medium text-navy-700">
                <span className="tick-rule text-signal-600" aria-hidden="true" />
                {leadership.eyebrow}
              </p>
              <h2 id="about-leadership-heading" className="mt-5 font-display text-[clamp(1.8rem,3.1vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.022em] text-navy-900">
                {leadership.title}
              </h2>
              <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">{leadership.lede}</p>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal>
              <ul className="border-t border-line">
                {leadership.members.map((member) => (
                  <li key={member.name} className="border-b border-line">
                    <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-start sm:gap-7">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-navy-900 font-display text-[14px] font-semibold tracking-[0.02em] text-white" aria-hidden="true">
                        {member.initials}
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                          <h3 className="text-[17px] font-semibold tracking-tight text-navy-900">{member.name}</h3>
                          <span className="text-balance text-[13.5px] font-semibold text-signal-700 md:whitespace-nowrap">{member.role}</span>
                        </div>
                        {member.note && <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">{member.note}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              </Reveal>
              <p className="mt-5 text-[13px] leading-relaxed text-mute">{leadership.footnote}</p>
            </div>
          </div>

          <div className="mt-16 border border-line bg-white px-8 py-12 lg:px-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="font-display text-[1.6rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[1.9rem]">{t.ctaTitle}</h2>
                <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{t.ctaBody}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => openWizard()}
                  className="inline-flex items-center gap-2 bg-navy-900 px-6 py-3.5 text-[13px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px"
                >
                  {c.quoteCta}
                </button>
                <Link
                  to={PATHS.services}
                  className="inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 text-[13px] font-medium tracking-wide text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                >
                  {c.services}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C4 — two bands moved here from the landing page (owner's choice of
          2026-09-17): nothing was cut, the phone's home page simply stopped
          carrying them. Safety comes first because its lede is about the
          operations leadership named in the band above, and because the page
          then closes on a light band instead of stacking a dark band against
          the dark footer. `#securite` and `#expertise` moved with the content,
          and the nav entries now point at `/a-propos#securite` and
          `/a-propos#expertise`. */}
      <Method />
      <Safety />
      <Expertise />
    </>
  );
}
