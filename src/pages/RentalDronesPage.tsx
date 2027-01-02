import { useEffect, useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import DroneCard from "../components/DroneCard";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { RENTAL_ACCESSORIES, preorderDrones, publishedFleet, type Drone } from "../data/fleet";
import { openWizard } from "../utils/wizard";
import { company } from "../data/company";
import { authHeaders } from "../lib/supabase";

/**
 * `/location/drones` — the rental catalogue (phase 6).
 *
 * Cards, then the pre-order band, then the accessories grid. Everything is
 * derived from `src/data/fleet.ts`, so with the fleet empty this route is not
 * published at all: `matchRoute` answers with `/location`, which carries the
 * process and the request form.
 *
 * "Me prévenir" posts `type: "notify"` — an e-mail address and nothing else,
 * which is exactly what that request type asks for, so the visitor who only
 * wants to be told when a model arrives is not made to fill a booking form.
 */
const API_ENDPOINT = "/api/quote";
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function RentalDronesPage() {
  const dict = useDict();
  const t = dict.rental;
  const c = dict.routes.common;
  const fleet = publishedFleet();
  const preorders = preorderDrones();
  const [notifyFor, setNotifyFor] = useState<Drone | null>(null);
  const [email, setEmail] = useState("");
  const [notifyState, setNotifyState] = useState<"idle" | "sending" | "done" | "failed" | "limited" | "error">("idle");
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  usePageMeta({
    title: t.dronesMeta.title,
    description: t.dronesMeta.description,
    path: `${PATHS.location}/drones`,
    jsonLd: [
      serviceListNode(
        fleet.map((drone) => ({
          name: t.drones[drone.id]?.name ?? drone.label,
          description: t.drones[drone.id]?.tagline ?? "",
          path: `${PATHS.location}/${drone.id}`,
        })),
      ),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.eyebrow, path: PATHS.location },
        { name: t.dronesTitle },
      ]),
    ],
  });

  /* Focus handling for the "notify me" dialog: trap, Escape, restore. */
  useEffect(() => {
    if (!notifyFor) return;
    const node = panel.current;
    const focusables = node ? Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
    focusables[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setNotifyFor(null);
        return;
      }
      if (event.key !== "Tab" || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener.current?.focus();
    };
  }, [notifyFor]);

  const submitNotify = async () => {
    const drone = notifyFor;
    if (!drone || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setNotifyState("failed");
      return;
    }
    setNotifyState("sending");
    try {
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        /* Phase 9 — a connected client's request is linked to their account:
           the API derives the user from this token, never from a field. Empty
           when accounts are off or nobody is connected. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ type: "notify", email: email.trim(), prestation: drone.label }),
      });
      /* A refused send is not an invalid address: 429 says « trop d'envois »,
         anything else the generic send error — « failed » stays for the e-mail. */
      setNotifyState(response.ok ? "done" : response.status === 429 ? "limited" : "error");
    } catch {
      setNotifyState("error");
    }
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.dronesTitle} lede={t.dronesLede}
        crumbs={[{ label: t.eyebrow, to: PATHS.location }, { label: t.dronesTitle }]}>
        <p className="mt-6 border-s-2 border-signal-600 ps-4 text-[13px] leading-relaxed text-mute">{t.legalNote}</p>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="fleet-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="fleet-heading" className="sr-only">
            {t.dronesTitle}
          </h2>
          <Reveal>
            <ul className="grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
              {fleet.map((drone) => (
                <li key={drone.id}>
                  <DroneCard drone={drone} />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Pre-orders — "Précommander" opens the booking form on `/location`,
          "Me prévenir" asks for an e-mail address only (`type: notify`). */}
      {preorders.length > 0 ? (
        <section aria-labelledby="preorder-heading" className="border-t border-line bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="preorder-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.preorderTitle}
            </h2>
            <ul className="mt-6 border border-line" role="list">
              {preorders.map((drone) => (
                <li
                  key={drone.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-paper px-6 py-5 last:border-b-0"
                >
                  <span className="font-display text-[1.02rem] font-medium text-navy-900">
                    {t.drones[drone.id]?.name ?? drone.label}
                  </span>
                  <span className="flex flex-wrap items-center gap-3">
                    <Link
                      to={PATHS.location}
                      className="inline-flex min-h-11 items-center bg-navy-900 px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:bg-navy-800"
                    >
                      {t.preorderCta}
                    </Link>
                    <button
                      type="button"
                      onClick={(event) => {
                        opener.current = event.currentTarget;
                        setEmail("");
                        setNotifyState("idle");
                        setNotifyFor(drone);
                      }}
                      className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-5 py-2.5 text-[12.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      <Bell size={14} className="text-signal-600" aria-hidden="true" />
                      {t.notifyCta}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Accessories grid — only the accessories the owner listed. */}
      {RENTAL_ACCESSORIES.length > 0 ? (
        <section aria-labelledby="accessories-heading" className="border-t border-line bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="accessories-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.accessoriesTitle}
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4" role="list">
              {RENTAL_ACCESSORIES.map((accessory) => (
                <li key={accessory.id} className="flex items-baseline justify-between gap-4 bg-white px-5 py-4">
                  <span className="text-[13.5px] text-ink">{t.packItems[accessory.id] ?? accessory.id}</span>
                  {accessory.pricePerDay !== null ? (
                    <span className="text-[12.5px] text-mute tabular-nums">
                      <span dir="ltr" className="inline-block">
                        {new Intl.NumberFormat(dict.locale.tag).format(accessory.pricePerDay)}{" "}
                        {dict.routes.prestations.currency}
                      </span>{" "}
                      {t.perDay}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-label={t.otherModel} className="border-t border-line bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => openWizard("Location")}
              className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.otherModel}
            </button>
            <Link
              to={PATHS.location}
              className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {t.booking.title}
            </Link>
          </div>
        </div>
      </section>

      {notifyFor ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/45 p-5">
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notify-title"
            className="w-full max-w-md border border-line bg-white p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="notify-title" className="font-display text-[1.15rem] leading-snug font-medium text-navy-900">
                {t.notifyCta} — {t.drones[notifyFor.id]?.name ?? notifyFor.label}
              </h2>
              <button
                type="button"
                onClick={() => setNotifyFor(null)}
                aria-label={dict.wizard.close}
                className="-me-2 -mt-2 shrink-0 p-2 text-mute transition-colors hover:text-navy-900"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            {notifyState === "done" ? (
              <p role="status" className="mt-5 text-[13.5px] leading-relaxed text-ink">
                {t.notifyDone}
              </p>
            ) : (
              <>
                <label htmlFor="notify-email" className="mt-5 block text-[12.5px] font-medium text-ink">
                  {t.notifyEmail}
                </label>
                <input
                  id="notify-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (notifyState === "failed" || notifyState === "limited" || notifyState === "error") setNotifyState("idle");
                  }}
                  placeholder={t.booking.emailPlaceholder}
                  className="mt-2 w-full border border-line-strong bg-white px-4 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-mute focus:border-navy-900"
                />
                {notifyState === "failed" || notifyState === "limited" || notifyState === "error" ? (
                  <p role="alert" className="mt-2 text-[12px] text-error">
                    {notifyState === "limited"
                      ? t.booking.errors.rateLimited
                      : notifyState === "error"
                        ? dict.join.errors.send
                        : t.notifyEmailInvalid}
                  </p>
                ) : null}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void submitNotify()}
                    disabled={notifyState === "sending"}
                    className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
                  >
                    {notifyState === "sending" ? t.booking.submitting : t.notifyCta}
                  </button>
                  <a
                    href={`mailto:${company.email}?subject=${encodeURIComponent(t.notifyCta)}`}
                    className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                  >
                    {t.booking.offlineEmail}
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
