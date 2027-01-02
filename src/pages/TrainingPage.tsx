import { useEffect, useRef, useState } from "react";
import { CalendarClock, Check, ChevronRight, Loader2, MapPin, Sparkles, Users } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { API_ENDPOINT } from "../components/ProjectWizard";
import { openCallback, openWizard } from "../utils/wizard";
import { authHeaders } from "../lib/supabase";
import {
  API_HEADCOUNT_FR,
  API_MODE_FR,
  API_START_FR,
  AUTHORISATION_HELP_CONFIRMED,
  HEADCOUNTS,
  STARTS,
  TRAINING_CITIES,
  TRAINING_FAQ,
  TRAINING_FUNDING,
  TRAINING_LOGOS,
  TRAINING_REVIEWS,
  publishedTrainings,
  type Headcount,
  type StartWindow,
  type TrainingMode,
} from "../data/training";

/* ------------------------------------------------------------------ */
/* Small field primitives — the same rhythm as the rental form          */
/* ------------------------------------------------------------------ */

function FieldError({ children }: { children: string }) {
  return (
    <p className="mt-1.5 text-[12.5px] text-error" role="alert">
      {children}
    </p>
  );
}

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

/* ------------------------------------------------------------------ */
/* The training assistant — five steps                                  */
/* ------------------------------------------------------------------ */

type Values = {
  training: string;
  headcount: Headcount | "";
  names: string;
  company: string;
  mode: TrainingMode;
  wilaya: string;
  start: StartWindow | "";
  startWeek: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  consent: boolean;
};

const EMPTY: Values = {
  training: "",
  headcount: "",
  names: "",
  company: "",
  mode: "centre",
  wilaya: "",
  start: "",
  startWeek: "",
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  consent: false,
};

type Errors = Partial<Record<keyof Values, string>>;

function TrainingAssistant() {
  const dict = useDict();
  const t = dict.training;
  const a = t.assistant;
  const w = dict.wizard;
  const courses = publishedTrainings();

  const [step, setStep] = useState(1);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [reference, setReference] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Steps differ in height: keep the panel in view rather than jumping to the top.
  useEffect(() => {
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [step]);

  const set =
    (key: keyof Values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const next = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
      setValues((current) => ({ ...current, [key]: next }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    };

  const pick = (key: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }) as Values);
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  function validateStep(current: number): boolean {
    const next: Errors = {};
    if (current === 1 && !values.training) next.training = a.courseErr;
    if (current === 2 && !values.headcount) next.headcount = a.headcountErr;
    if (current === 3 && values.mode === "site" && values.wilaya.trim().length < 2) next.wilaya = a.wilayaErr;
    if (current === 4 && !values.start) next.start = a.startErr;
    if (current === 5) {
      if (`${values.firstName.trim()} ${values.lastName.trim()}`.trim().length < 2) next.firstName = w.nameErr;
      if (!/^\+?[0-9 ().-]{6,}$/.test(values.phone.trim())) next.phone = w.phoneErr;
      if (values.email.trim() && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(values.email.trim())) next.email = w.emailErr;
      if (!values.consent) next.consent = w.consentError;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  const selected = courses.find((course) => course.id === values.training) ?? null;
  const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();

  /** Canonical French recap — the register reads the same in every language. */
  function recapLines(): string[] {
    const start = values.start ? `${API_START_FR[values.start]}${values.startWeek.trim() ? ` — ${values.startWeek.trim()}` : ""}` : "";
    return [
      values.headcount ? API_HEADCOUNT_FR[values.headcount as Headcount] : "",
      values.names.trim() ? `Noms : ${values.names.trim().replace(/\s*\n\s*/g, ", ")}` : "",
      API_MODE_FR[values.mode],
      values.mode === "site" && values.wilaya.trim() ? `Wilaya : ${values.wilaya.trim()}` : "",
      start,
      values.company.trim() ? `Société : ${values.company.trim()}` : "",
    ].filter(Boolean);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validateStep(5)) return;
    setStatus("sending");
    setErrors({});

    try {
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        /* Phase 9 — a connected client's request is linked to their account:
           the API derives the user from this token, never from a field. Empty
           when accounts are off or nobody is connected. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          type: "training",
          /* Canonical French values, whatever the interface language. `service`
             is deliberately absent: "Formation" is not one of the closed
             SERVICES values the register triages on, and `lib/quote-core.mjs`
             already labels the record's own row "Formation". */
          training: selected?.label ?? values.training,
          headcount: values.headcount ? API_HEADCOUNT_FR[values.headcount as Headcount] : "",
          trainingMode: values.mode,
          trainingStart: values.start
            ? `${API_START_FR[values.start]}${values.startWeek.trim() ? ` — ${values.startWeek.trim()}` : ""}`
            : "",
          wilaya: values.wilaya.trim(),
          name: fullName,
          phone: values.phone.trim(),
          email: values.email.trim(),
          company: values.company.trim(),
          clientType: values.company.trim() ? "entreprise" : "particulier",
          message: recapLines().join(" · "),
        }),
      });
      const data = (await response.json()) as { ok?: boolean; id?: string };
      if (!response.ok || !data.ok || !data.id) throw new Error("request failed");
      setReference(data.id.slice(0, 8).toUpperCase());
      setStatus("sent");
    } catch {
      setStatus("idle");
      setErrors({ consent: w.errorBody });
    }
  }

  /* Confirmation — the reference is the same eight characters the register shows. */
  if (status === "sent") {
    return (
      <div className="border border-line bg-white p-7 lg:p-9" role="status">
        <p className="flex items-center gap-3 font-display text-[1.15rem] font-medium tracking-tight text-navy-900">
          <Check size={18} className="text-success" aria-hidden="true" />
          {w.successTitle}
        </p>
        {reference ? <p className="mt-3 text-[13px] text-ink">{w.successRef(reference)}</p> : null}
        <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{dict.routes.common.ctaBody}</p>
        <button
          type="button"
          onClick={() => {
            setValues(EMPTY);
            setStep(1);
            setStatus("idle");
            setReference(null);
          }}
          className="mt-6 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
        >
          {a.againLabel}
        </button>
      </div>
    );
  }

  const headings = [a.courseLabel, a.headcountLabel, a.modeLabel, a.startLabel, a.contactTitle];

  return (
    <div className="border border-line bg-white p-7 lg:p-9" ref={panelRef}>
      {/* Stepper — numbers only, the question is the panel's own heading. */}
      <p className="text-[12px] font-medium tracking-wide text-mute">{a.step(step, 5)}</p>
      <ol className="mt-3 flex items-center gap-2" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <li key={n} className="flex flex-1 items-center gap-2">
            <span
              className={`flex size-7 shrink-0 items-center justify-center border text-[12px] font-semibold ${
                n === step ? "border-navy-900 bg-navy-900 text-white" : n < step ? "border-success text-success" : "border-line text-mute"
              }`}
            >
              {n < step ? <Check size={13} aria-hidden="true" /> : n}
            </span>
            {n < 5 ? <span className={`h-px flex-1 ${n < step ? "bg-success/40" : "bg-line"}`} /> : null}
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate className="mt-8">
        <fieldset className="border-0 p-0">
          <legend className="font-display text-[1.15rem] leading-snug font-medium tracking-tight text-navy-900">
            {headings[step - 1]}
          </legend>

          {/* 1 — the course, and only the fields that are filled */}
          {step === 1 ? (
            <div className="mt-5 space-y-4">
              <label className="block" htmlFor="ta-course">
                <span className="sr-only">{a.courseLabel}</span>
                <select
                  id="ta-course"
                  className={inputClass}
                  value={values.training}
                  onChange={set("training")}
                  aria-invalid={errors.training ? true : undefined}
                  aria-describedby={errors.training ? "ta-course-error" : undefined}
                >
                  <option value="">—</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {t.courses[course.id]?.name ?? course.label}
                    </option>
                  ))}
                </select>
              </label>
              {errors.training ? <FieldError>{errors.training}</FieldError> : null}

              {selected ? (
                <div className="border border-line bg-paper/60 p-5" aria-live="polite">
                  {t.courses[selected.id]?.tagline ? (
                    <p className="text-[13px] leading-relaxed text-ink">{t.courses[selected.id].tagline}</p>
                  ) : null}

                  <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[13px]">
                    {[
                      { k: t.fieldLabels.remoteHours, v: selected.remoteHours === null ? null : `${selected.remoteHours} h` },
                      { k: t.fieldLabels.onsiteHours, v: selected.onsiteHours === null ? null : `${selected.onsiteHours} h` },
                      { k: t.fieldLabels.seats, v: selected.seats === null ? null : t.seatsValue(selected.seats) },
                      {
                        k: t.fieldLabels.price,
                        v:
                          selected.price === null
                            ? null
                            : t.priceValue(new Intl.NumberFormat(dict.locale.tag).format(selected.price), dict.routes.prestations.currency),
                      },
                    ]
                      .filter((row): row is { k: string; v: string } => row.v !== null)
                      .map((row) => (
                        <div key={row.k} className="flex justify-between gap-4">
                          <dt className="text-mute">{row.k}</dt>
                          <dd className="text-right font-semibold text-ink">{row.v}</dd>
                        </div>
                      ))}
                  </dl>

                  {selected.prerequisites.length ? (
                    <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
                      <span className="text-mute">{t.fieldLabels.prerequisites} — </span>
                      {selected.prerequisites.map((key) => t.prerequisites[key]).filter(Boolean).join(" · ")}
                    </p>
                  ) : null}

                  {selected.extras.length ? (
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                      <span className="text-mute">{t.extrasTitle} — </span>
                      {selected.extras.map((key) => t.extras[key]).filter(Boolean).join(" · ")}
                    </p>
                  ) : null}

                  {t.courses[selected.id]?.program.length ? (
                    <ul className="mt-4 space-y-1.5 border-t border-line pt-4" role="list">
                      {t.courses[selected.id].program.map((line) => (
                        <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-signal-500" aria-hidden="true" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {selected.programPdf ? (
                    <a
                      href={selected.programPdf}
                      download
                      className="mt-4 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                    >
                      {t.fieldLabels.programPdf}
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* 2 — how many trainees, their names if known, the company if any */}
          {step === 2 ? (
            <div className="mt-5 space-y-5">
              <div>
                <span className="block text-[12px] font-medium tracking-wide text-ink">{a.headcountLabel}</span>
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={a.headcountLabel}>
                  {HEADCOUNTS.map((entry) => {
                    const active = values.headcount === entry;
                    const label = entry === "1" ? a.headcounts.un : entry === "2" ? a.headcounts.deux : entry === "3" ? a.headcounts.trois : a.headcounts.plus;
                    return (
                      <button
                        key={entry}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => pick("headcount", entry)}
                        className={`inline-flex min-h-11 items-center justify-center border px-5 text-[13px] font-medium transition-colors ${
                          active ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                {errors.headcount ? <FieldError>{errors.headcount}</FieldError> : null}
              </div>

              <label className="block" htmlFor="ta-names">
                <span className="block text-[12px] font-medium tracking-wide text-ink">{a.namesLabel}</span>
                <textarea
                  id="ta-names"
                  rows={3}
                  className={`${inputClass} resize-y`}
                  value={values.names}
                  onChange={set("names")}
                  placeholder={a.namesPlaceholder}
                />
                <span className="mt-1.5 block text-[12px] text-mute">{a.namesOptional}</span>
              </label>

              <label className="block" htmlFor="ta-company">
                <span className="block text-[12px] font-medium tracking-wide text-ink">{w.company}</span>
                <input id="ta-company" className={inputClass} value={values.company} onChange={set("company")} placeholder={w.companyPh} />
              </label>
            </div>
          ) : null}

          {/* 3 — at the centre or on site; the wilaya only matters on site */}
          {step === 3 ? (
            <div className="mt-5 space-y-5">
              <div>
                <span className="block text-[12px] font-medium tracking-wide text-ink">{a.modeLabel}</span>
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={a.modeLabel}>
                  {(["centre", "site"] as const).map((mode) => {
                    const active = values.mode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => pick("mode", mode)}
                        className={`inline-flex min-h-11 items-center gap-2 border px-5 text-[13px] font-medium transition-colors ${
                          active ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                        }`}
                      >
                        <MapPin size={14} aria-hidden="true" />
                        {a.modes[mode]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {values.mode === "site" ? (
                <label className="block" htmlFor="ta-wilaya">
                  <span className="block text-[12px] font-medium tracking-wide text-ink">
                    {a.wilayaLabel}
                    <span className="text-signal-600"> *</span>
                  </span>
                  <input
                    id="ta-wilaya"
                    className={inputClass}
                    value={values.wilaya}
                    onChange={set("wilaya")}
                    placeholder={a.wilayaPlaceholder}
                    aria-invalid={errors.wilaya ? true : undefined}
                  />
                </label>
              ) : null}
              {errors.wilaya ? <FieldError>{errors.wilaya}</FieldError> : null}
            </div>
          ) : null}

          {/* 4 — when the session should start */}
          {step === 4 ? (
            <div className="mt-5 space-y-4">
              <div className="space-y-2" role="radiogroup" aria-label={a.startLabel}>
                {STARTS.map((entry) => {
                  const active = values.start === entry;
                  const Icon = entry === "semaine" ? CalendarClock : Users;
                  return (
                    <button
                      key={entry}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => pick("start", entry)}
                      className={`flex min-h-11 w-full items-center gap-3 border px-4 py-3 text-left text-[13px] transition-colors ${
                        active ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                      }`}
                    >
                      <Icon size={15} aria-hidden="true" className={active ? "text-white" : "text-mute"} />
                      {a.starts[entry]}
                    </button>
                  );
                })}
              </div>
              {errors.start ? <FieldError>{errors.start}</FieldError> : null}

              {values.start === "semaine" ? (
                <label className="block" htmlFor="ta-week">
                  <span className="block text-[12px] font-medium tracking-wide text-ink">{a.startWeekLabel}</span>
                  <input
                    id="ta-week"
                    className={inputClass}
                    value={values.startWeek}
                    onChange={set("startWeek")}
                    placeholder={a.startWeekPlaceholder}
                  />
                </label>
              ) : null}
            </div>
          ) : null}

          {/* 5 — identity, consent and the recap as the register will read it */}
          {step === 5 ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="block" htmlFor="ta-first">
                  <span className="block text-[12px] font-medium tracking-wide text-ink">
                    {w.firstName}
                    <span className="text-signal-600"> *</span>
                  </span>
                  <input id="ta-first" className={inputClass} value={values.firstName} onChange={set("firstName")} autoComplete="given-name" />
                </label>
                <label className="block" htmlFor="ta-last">
                  <span className="block text-[12px] font-medium tracking-wide text-ink">
                    {w.lastName}
                    <span className="text-signal-600"> *</span>
                  </span>
                  <input id="ta-last" className={inputClass} value={values.lastName} onChange={set("lastName")} autoComplete="family-name" />
                </label>
              </div>
              {errors.firstName ? <FieldError>{errors.firstName}</FieldError> : null}

              <label className="block" htmlFor="ta-phone">
                <span className="block text-[12px] font-medium tracking-wide text-ink">
                  {w.phone}
                  <span className="text-signal-600"> *</span>
                </span>
                <input
                  id="ta-phone"
                  type="tel"
                  className={inputClass}
                  value={values.phone}
                  onChange={set("phone")}
                  placeholder={w.phonePh}
                  autoComplete="tel"
                  aria-invalid={errors.phone ? true : undefined}
                />
              </label>
              {errors.phone ? <FieldError>{errors.phone}</FieldError> : null}

              <label className="block" htmlFor="ta-email">
                <span className="block text-[12px] font-medium tracking-wide text-ink">{a.emailLabel}</span>
                <input
                  id="ta-email"
                  type="email"
                  className={inputClass}
                  value={values.email}
                  onChange={set("email")}
                  placeholder={w.emailPh}
                  autoComplete="email"
                  aria-invalid={errors.email ? true : undefined}
                />
              </label>
              {errors.email ? <FieldError>{errors.email}</FieldError> : null}

              <div className="border border-line bg-paper/60 p-5">
                <p className="text-[12px] font-medium text-mute">{w.recapTitle}</p>
                <dl className="mt-3 space-y-2 text-[13px]">
                  {[
                    { k: a.recapLabels.course, v: selected ? (t.courses[selected.id]?.name ?? selected.label) : "" },
                    { k: a.recapLabels.headcount, v: values.headcount ? (values.headcount === "3+" ? a.headcounts.plus : a.headcounts[values.headcount === "1" ? "un" : values.headcount === "2" ? "deux" : "trois"]) : "" },
                    { k: a.recapLabels.names, v: values.names.trim().replace(/\s*\n\s*/g, ", ") },
                    { k: a.recapLabels.mode, v: a.modes[values.mode] },
                    { k: a.recapLabels.wilaya, v: values.mode === "site" ? values.wilaya.trim() : "" },
                    {
                      k: a.recapLabels.start,
                      v: values.start ? `${a.starts[values.start]}${values.startWeek.trim() ? ` — ${values.startWeek.trim()}` : ""}` : "",
                    },
                    { k: w.company, v: values.company.trim() },
                  ]
                    .filter((row) => row.v)
                    .map((row) => (
                      <div key={row.k} className="flex justify-between gap-4">
                        <dt className="text-mute">{row.k}</dt>
                        <dd className="text-right font-semibold text-ink">{row.v}</dd>
                      </div>
                    ))}
                </dl>
              </div>

              <label className="flex cursor-pointer items-start gap-3 pt-1" htmlFor="ta-consent">
                <input
                  id="ta-consent"
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-navy-900"
                  checked={values.consent}
                  onChange={set("consent")}
                  aria-invalid={errors.consent ? true : undefined}
                />
                <span className="text-[12.5px] leading-relaxed text-ink-soft">
                  {w.consent}{" "}
                  <Link to={PATHS.data} className="border-b border-line-strong hover:border-navy-900">
                    {w.consentLink}
                  </Link>
                </span>
              </label>
              {errors.consent ? <FieldError>{errors.consent}</FieldError> : null}
            </div>
          ) : null}
        </fieldset>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <button
            type="button"
            onClick={() => setStep((current) => Math.max(1, current - 1))}
            disabled={step === 1}
            className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 disabled:cursor-not-allowed disabled:border-line disabled:text-mute/60"
          >
            {a.back}
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => validateStep(step) && setStep((current) => Math.min(5, current + 1))}
              className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {a.next}
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px disabled:cursor-wait disabled:opacity-70"
            >
              {status === "sending" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
              {status === "sending" ? a.submitting : a.submit}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* `/formation`                                                         */
/* ------------------------------------------------------------------ */

/**
 * The training catalogue (phase 8).
 *
 * Hidden today: `FORMATION` is answered "non" in section 0, so `/formation` is
 * not in `allPaths()`, not in the sitemap and not in the main menu — the address
 * answers with `/` and is replaced in the browser. The page is built and waits:
 * a course prints only the fields the owner supplied, the funding band, the city
 * band and "Infos pratiques" appear only with their own data, reviews and client
 * logos come from the company's files and never from invention, and the sentence
 * about help with the regulatory authorisations stays a refusal until the owner
 * confirms such help exists.
 */
export default function TrainingPage() {
  const dict = useDict();
  const t = dict.training;
  const r = dict.routes.training;
  const c = dict.routes.common;
  const courses = publishedTrainings();
  const questions = TRAINING_FAQ.map((id) => t.faq[id]).filter(Boolean);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.formation,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      {/* The catalogue */}
      <section aria-labelledby="courses-heading" className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="courses-heading" className="font-display text-[1.7rem] leading-tight font-medium tracking-tight text-navy-900 lg:text-[2rem]">
            {t.coursesTitle}
          </h2>

          {courses.length ? (
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" role="list">
              {courses.map((course) => {
                const copy = t.courses[course.id];
                const prereqs = course.prerequisites.map((key) => t.prerequisites[key]).filter(Boolean);
                const extras = course.extras.map((key) => t.extras[key]).filter(Boolean);
                return (
                  <Reveal
                    as="li"
                    key={course.id}
                    className="flex h-full flex-col border border-line bg-white p-7 transition-colors hover:border-navy-300"
                  >
                    <h3 className="font-display text-[1.15rem] leading-snug font-medium tracking-tight text-navy-900">{copy?.name ?? course.label}</h3>
                    {copy?.tagline ? <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{copy.tagline}</p> : null}

                    <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[13px]">
                      {[
                        { k: t.fieldLabels.remoteHours, v: course.remoteHours === null ? null : `${course.remoteHours} h` },
                        { k: t.fieldLabels.onsiteHours, v: course.onsiteHours === null ? null : `${course.onsiteHours} h` },
                        { k: t.fieldLabels.seats, v: course.seats === null ? null : t.seatsValue(course.seats) },
                        {
                          k: t.fieldLabels.price,
                          v:
                            course.price === null
                              ? null
                              : t.priceValue(new Intl.NumberFormat(dict.locale.tag).format(course.price), dict.routes.prestations.currency),
                        },
                      ]
                        .filter((row): row is { k: string; v: string } => row.v !== null)
                        .map((row) => (
                          <div key={row.k} className="flex justify-between gap-4">
                            <dt className="text-mute">{row.k}</dt>
                            <dd className="text-right font-semibold text-ink">{row.v}</dd>
                          </div>
                        ))}
                    </dl>

                    {prereqs.length ? (
                      <p className="mt-4 text-[12.5px] leading-relaxed text-ink-soft">
                        <span className="text-mute">{t.fieldLabels.prerequisites} — </span>
                        {prereqs.join(" · ")}
                      </p>
                    ) : null}

                    {extras.length ? (
                      <div className="mt-5 border-t border-line pt-5">
                        <p className="flex items-center gap-2 text-[12px] font-medium text-mute">
                          <Sparkles size={13} aria-hidden="true" />
                          {t.extrasTitle}
                        </p>
                        <ul className="mt-3 space-y-1.5" role="list">
                          {extras.map((entry) => (
                            <li key={entry} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-success" aria-hidden="true" />
                              {entry}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {copy?.program.length ? (
                      <ul className="mt-5 space-y-1.5 border-t border-line pt-5" role="list">
                        {copy.program.map((line) => (
                          <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-signal-500" aria-hidden="true" />
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                      {course.programPdf ? (
                        <a
                          href={course.programPdf}
                          download
                          className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                        >
                          {t.fieldLabels.programPdf}
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => openWizard()}
                        className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                      >
                        {t.quoteCta}
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          ) : (
            /* The catalogue is empty: say so, and open the request path. */
            <div className="mt-8 max-w-2xl border border-line bg-paper/60 p-7">
              <p className="font-display text-[1.05rem] leading-snug font-medium tracking-tight text-navy-900">{t.emptyTitle}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{t.emptyBody}</p>
            </div>
          )}
        </div>
      </section>

      {/* The assistant */}
      <section aria-labelledby="assistant-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="assistant-heading" className="font-display text-[1.5rem] leading-tight font-medium tracking-tight text-navy-900 lg:text-[1.8rem]">
                {t.assistant.title}
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{t.lede}</p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <TrainingAssistant />
            </div>
          </div>
        </div>
      </section>

      {/* Funding — only with the owner's own wording */}
      {TRAINING_FUNDING ? (
        <section aria-labelledby="funding-heading" className="bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="funding-heading" className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900">
              {t.fundingTitle}
            </h2>
            <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-ink-soft">{TRAINING_FUNDING}</p>
          </div>
        </section>
      ) : null}

      {/* Cities — only where a session can really take place */}
      {TRAINING_CITIES.length ? (
        <section aria-labelledby="cities-heading" className="bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="cities-heading" className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900">
              {t.citiesTitle}
            </h2>
            <ul className="mt-7 flex flex-wrap gap-2.5" role="list">
              {TRAINING_CITIES.map((city) => (
                <li key={city} className="border border-line bg-white px-4 py-2.5 text-[12.5px] font-medium text-ink">
                  {city}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* "Infos pratiques" — a question is asked only where an answer exists */}
      {questions.length ? (
        <section aria-labelledby="faq-heading" className="bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="faq-heading" className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900">
              {t.faqTitle}
            </h2>
            <ul className="mt-8 divide-y divide-line border-t border-line" role="list">
              {questions.map((entry) => (
                <li key={entry.q}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-5 font-display text-[1.02rem] leading-snug font-medium text-navy-900 transition-colors hover:text-navy-700">
                      {entry.q}
                      <span className="mt-0.5 shrink-0 text-[15px] text-signal-600 transition-transform group-open:rotate-45" aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-ink-soft">{entry.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Reviews — the company's own, never invented */}
      {TRAINING_REVIEWS.length ? (
        <section aria-labelledby="reviews-heading" className="bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="reviews-heading" className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900">
              {dict.site.reviewsTitle}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2" role="list">
              {TRAINING_REVIEWS.map((review) => (
                <li key={review.author} className="border border-line bg-white p-6">
                  <p className="text-[13.5px] leading-relaxed text-ink">{review.text}</p>
                  <p className="mt-4 text-[12px] font-medium text-mute">{review.author}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Client logos — files the company supplied */}
      {TRAINING_LOGOS.length ? (
        <section aria-labelledby="logos-heading" className="bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="logos-heading" className="text-center text-[12px] font-medium tracking-wide text-mute uppercase">
              {dict.site.logosTitle}
            </h2>
            <ul className="mt-7 flex flex-wrap items-center justify-center gap-6" role="list">
              {TRAINING_LOGOS.map((logo) => (
                <li key={logo.name} className="flex items-center justify-center bg-white px-4 py-3">
                  <img src={logo.src} alt={logo.alt} className="h-9 w-auto object-contain" loading="lazy" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Authorisations: a refusal, not a service — and a link to the framework */}
      {AUTHORISATION_HELP_CONFIRMED ? null : (
        <section className="bg-paper py-10 lg:py-14">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <div className="max-w-3xl border-l-2 border-signal-500 pl-5">
              <p className="text-[13px] leading-relaxed text-ink-soft">{t.noAuthorisationHelp}</p>
              <Link
                to={PATHS.regulation}
                className="mt-4 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
              >
                {dict.regulation.title}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Quote and callback */}
      <section aria-labelledby="cta-heading" className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="border border-line bg-paper/50 p-7 lg:p-10">
            <h2 id="cta-heading" className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900 lg:text-[1.7rem]">
              {c.ctaTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-ink-soft">{c.ctaBody}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openWizard()}
                className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
              >
                {t.quoteCta}
              </button>
              <button
                type="button"
                onClick={() => openCallback()}
                className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-6 py-3 text-[13px] font-medium text-ink transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
              >
                {t.callbackCta}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
