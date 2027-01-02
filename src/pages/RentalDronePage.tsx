import { useState } from "react";
import {
  Aperture,
  Backpack,
  Battery,
  Briefcase,
  Camera,
  ChevronDown,
  Cpu,
  Fan,
  HardDrive,
  Plane,
  Radio,
  ShieldCheck,
  ShieldOff,
  Video,
  Wind,
  Weight,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import RentalForm from "../components/RentalForm";
import DroneCard from "../components/DroneCard";
import Reveal from "../components/Reveal";
import { IllustrationTag } from "../components/IllustrationTag";
import { PATHS, dronePath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, faqPageNode } from "../router/jsonld";
import { accessoriesOf, droneById, publishedFleet, type SpecKey } from "../data/fleet";
import { cn } from "../utils/cn";

/**
 * `/location/[id]` — one drone (phase 6).
 *
 * Breadcrumb, photograph, "Votre pack", the presentation, the included
 * advantages, the plans (with and without commitment, with their deposit), the
 * unfoldable characteristics, "Casse et remplacement", the optional accessories,
 * the FAQ and the other rentals — then the booking form, pre-filled with this
 * model.
 *
 * Every band is drawn only from supplied values: a characteristic that is null is
 * not a row, a question without an answer is not asked, an accessory that is not
 * in the catalogue is not offered, and a plan without a price or deposit states
 * neither. The legal note sits under the title, as on every rental page.
 */

/* Pack icons — one per pack item the data may declare. An unknown id gets no
   icon, never a wrong one. */
const PACK_ICONS: Record<string, LucideIcon> = {
  drone: Plane,
  batteries: Battery,
  radiocommande: Radio,
  sac: Backpack,
  valise: Briefcase,
  helices: Fan,
  chargeur: Battery,
  "filtres-nd": Aperture,
  "carte-memoire": HardDrive,
};

/* The eight characteristics, in the order the owner listed them. */
const SPEC_ORDER: { key: SpecKey; icon: LucideIcon }[] = [
  { key: "mass", icon: Weight },
  { key: "endurance", icon: Battery },
  { key: "range", icon: Radio },
  { key: "wind", icon: Wind },
  { key: "camera", icon: Camera },
  { key: "photo", icon: Aperture },
  { key: "video", icon: Video },
  { key: "obstacles", icon: Cpu },
];

export default function RentalDronePage({ id }: { id: string }) {
  const dict = useDict();
  const t = dict.rental;
  const c = dict.routes.common;
  const drone = droneById(id);
  const [specsOpen, setSpecsOpen] = useState(false);

  /* `matchRoute` only resolves a published drone id; this is the safety net. */
  if (!drone) return null;

  const copy = t.drones[drone.id];
  const name = copy?.name ?? drone.label;
  const path = dronePath(drone.id);
  const locale = dict.locale.tag;
  const currency = dict.routes.prestations.currency;
  const accessories = accessoriesOf(drone);
  const others = publishedFleet().filter((entry) => drone.related.includes(entry.id));
  const specs = SPEC_ORDER.filter((spec) => drone.specs[spec.key]);
  const answeredFaq = drone.faq.flatMap((questionId) => {
    const answer = copy?.faq?.[questionId];
    return answer ? [{ id: questionId, q: t.faqQuestions[questionId] ?? questionId, a: answer }] : [];
  });
  const money = (value: number) => `${new Intl.NumberFormat(locale).format(value)} ${currency}`;

  usePageMeta({
    title: `${name} — ${t.dronesTitle}`,
    description: copy?.tagline ?? t.dronesLede,
    path,
    jsonLd: [
      ...(answeredFaq.length > 0 ? [faqPageNode(answeredFaq.map((item) => ({ q: item.q, a: item.a })))] : []),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.eyebrow, path: PATHS.location },
        { name: t.dronesTitle, path: `${PATHS.location}/drones` },
        { name },
      ]),
    ],
  });

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={name}
        lede={copy?.tagline ?? t.dronesLede}
        crumbs={[
          { label: t.eyebrow, to: PATHS.location },
          { label: t.dronesTitle, to: `${PATHS.location}/drones` },
          { label: name },
        ]}
      >
        <p className="mt-6 border-s-2 border-signal-600 ps-4 text-[13px] leading-relaxed text-mute">{t.legalNote}</p>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="drone-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="drone-heading" className="sr-only">
            {name}
          </h2>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              {drone.image ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
                  <img
                    src={drone.image.src}
                    srcSet={drone.image.srcSet}
                    sizes="(max-width: 1023px) 92vw, 58vw"
                    width={drone.image.width}
                    height={drone.image.height}
                    alt={drone.image.alt}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <IllustrationTag label={dict.media.caption} />
                </div>
              ) : null}

              {/* "Votre pack" — the content, one icon per item. */}
              {drone.pack.length > 0 ? (
                <div className="mt-8 border border-line bg-white p-6 lg:p-7">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">{t.packTitle}</h3>
                  <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2" role="list">
                    {drone.pack.map((itemId) => {
                      const Icon = PACK_ICONS[itemId];
                      return (
                        <li key={itemId} className="flex items-center gap-3 text-[13.5px] text-ink">
                          {Icon ? <Icon size={16} className="shrink-0 text-signal-600" aria-hidden="true" /> : null}
                          {t.packItems[itemId] ?? itemId}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {copy?.presentation ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.presentationTitle}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{copy.presentation}</p>
                </div>
              ) : null}

              {drone.advantages.length > 0 ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.includedTitle}
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3" role="list">
                    {drone.advantages.map((advantageId) => (
                      <li key={advantageId} className="flex items-baseline gap-2.5 text-[13.5px] text-ink">
                        <span className="datum mt-[7px]" aria-hidden="true" />
                        {t.advantages[advantageId] ?? advantageId}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Plans — with or without commitment, and the deposit. */}
              {drone.plans.length > 0 ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">{t.plansTitle}</h3>
                  <ul className="mt-4 border border-line bg-white" role="list">
                    {drone.plans.map((plan) => (
                      <li
                        key={plan.id}
                        className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line px-5 py-4 last:border-b-0"
                      >
                        <span className="font-display text-[14px] font-medium text-navy-900">
                          {t.plans[plan.id] ?? plan.id}
                        </span>
                        <span className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[13px] text-ink-soft">
                          {plan.price !== null ? (
                            <span className="tabular-nums">
                              <span dir="ltr" className="inline-block">{money(plan.price)}</span> {t.perDay}
                            </span>
                          ) : null}
                          {plan.deposit !== null ? (
                            <span className="tabular-nums">
                              {t.depositLabel} : <span dir="ltr" className="inline-block">{money(plan.deposit)}</span>
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Characteristics — unfoldable, and only the supplied rows. */}
              {specs.length > 0 ? (
                <div className="mt-8 border border-line bg-white">
                  <button
                    type="button"
                    onClick={() => setSpecsOpen((open) => !open)}
                    aria-expanded={specsOpen}
                    aria-controls="drone-specs"
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start"
                  >
                    <span className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                      {t.specsTitle}
                    </span>
                    <ChevronDown
                      size={17}
                      className={cn("shrink-0 text-mute transition-transform duration-300", specsOpen && "rotate-180")}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id="drone-specs"
                    hidden={!specsOpen}
                    className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
                  >
                    <dl className="border-t border-line">
                      {specs.map((spec) => {
                        const Icon = spec.icon;
                        return (
                          <div key={spec.key} className="flex items-baseline justify-between gap-6 border-b border-line px-6 py-3.5 last:border-b-0">
                            <dt className="flex items-center gap-2.5 text-[12.5px] text-mute">
                              <Icon size={14} className="text-signal-600" aria-hidden="true" />
                              {t.specLabels[spec.key]}
                            </dt>
                            <dd className="text-[13px] text-ink">
                              <span dir="ltr" className="inline-block">{drone.specs[spec.key]}</span>
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                </div>
              ) : null}

              {/* Breakage and replacement — covered, not covered, cost. */}
              {drone.damage.covered.length > 0 || drone.damage.notCovered.length > 0 || drone.damage.cost ? (
                <div className="mt-8 border border-line bg-paper p-6 lg:p-7">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.damageTitle}
                  </h3>
                  <div className="mt-5 grid grid-cols-1 gap-7 sm:grid-cols-2">
                    {drone.damage.covered.length > 0 ? (
                      <div>
                        <p className="flex items-center gap-2 text-[12px] font-semibold text-navy-900">
                          <ShieldCheck size={14} className="text-signal-700" aria-hidden="true" />
                          {t.damageCovered}
                        </p>
                        <ul className="mt-3 space-y-2" role="list">
                          {drone.damage.covered.map((lineId) => (
                            <li key={lineId} className="flex items-baseline gap-2.5 text-[13px] leading-snug text-ink">
                              <span className="datum mt-[7px]" aria-hidden="true" />
                              {t.damageLines[lineId] ?? lineId}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {drone.damage.notCovered.length > 0 ? (
                      <div>
                        <p className="flex items-center gap-2 text-[12px] font-semibold text-navy-900">
                          <ShieldOff size={14} className="text-mute" aria-hidden="true" />
                          {t.damageNotCovered}
                        </p>
                        <ul className="mt-3 space-y-2" role="list">
                          {drone.damage.notCovered.map((lineId) => (
                            <li key={lineId} className="flex items-baseline gap-2.5 text-[13px] leading-snug text-mute">
                              <span className="datum datum--void mt-[7px]" aria-hidden="true" />
                              {t.damageLines[lineId] ?? lineId}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  {drone.damage.cost ? (
                    <p className="mt-5 border-t border-line pt-4 text-[13px] text-ink">
                      {t.damageCost} : <span className="font-semibold tabular-nums">{drone.damage.cost}</span>
                    </p>
                  ) : null}
                </div>
              ) : null}

              {accessories.length > 0 ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    {t.optionalAccessories}
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2.5" role="list">
                    {accessories.map((accessory) => (
                      <li
                        key={accessory.id}
                        className="inline-flex min-h-11 items-center gap-3 border border-line-strong bg-white px-4 py-2.5 text-[13px] text-ink"
                      >
                        {t.packItems[accessory.id] ?? accessory.id}
                        {accessory.pricePerDay !== null ? (
                          <span className="text-[12px] text-mute tabular-nums">
                            <span dir="ltr" className="inline-block">{money(accessory.pricePerDay)}</span> {t.perDay}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* FAQ — only the questions that have an answer. */}
              {answeredFaq.length > 0 ? (
                <div className="mt-8">
                  <h3 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">{t.faqTitle}</h3>
                  <dl className="mt-4 border-t border-line">
                    {answeredFaq.map((item) => (
                      <div key={item.id} className="border-b border-line py-4">
                        <dt className="text-[13.5px] font-medium text-ink">{item.q}</dt>
                        <dd className="mt-2 text-[13px] leading-relaxed text-ink-soft">{item.a}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <RentalForm droneId={drone.id} />
                <p className="mt-5 text-[12.5px] leading-relaxed text-mute">{t.supervision}</p>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {/* Other rentals — the related models the owner named. */}
      {others.length > 0 ? (
        <section aria-labelledby="other-rentals-heading" className="border-t border-line bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="other-rentals-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.otherRentals}
            </h2>
            <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
              {others.map((other) => (
                <li key={other.id}>
                  <DroneCard drone={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
