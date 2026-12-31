import { useState } from "react";
import { Briefcase, Check, Loader2, MapPin, Send } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { API_ENDPOINT } from "../components/ProjectWizard";
import { authHeaders } from "../lib/supabase";
import { hasJobs, publishedJobs } from "../data/jobs";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

type Values = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
};

const EMPTY: Values = { firstName: "", lastName: "", phone: "", email: "", message: "", consent: false };

type Errors = Partial<Record<keyof Values, string>>;

/**
 * `/recrutement` — openings and the spontaneous application (phase 10).
 *
 * No offer is invented: `src/data/jobs.ts` is empty, so the page says nothing is
 * open and keeps the one path that needs no data — the spontaneous application,
 * which posts to `POST /api/quote` as `type: "job"`. The day an offer is supplied
 * its card appears here with only the fields the owner filled (contract, city,
 * closing date, tasks, requirements): a null removes its line.
 */
export default function JobsPage() {
  const dict = useDict();
  const jb = dict.jobs;
  const w = dict.wizard;
  const r = dict.routes.jobs;
  const c = dict.routes.common;
  const jobs = publishedJobs();
  const contracts = jb.contracts as Record<string, string>;

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [reference, setReference] = useState<string | null>(null);
  /* Which offer the visitor clicked "Postuler" on — the canonical French title
     goes to the register, so an application is triageable at a glance. */
  const [offer, setOffer] = useState<string | null>(null);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.jobs,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  const set =
    (key: keyof Values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
      setValues((current) => ({ ...current, [key]: next }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    };

  function validate(): boolean {
    const next: Errors = {};
    if (`${values.firstName.trim()} ${values.lastName.trim()}`.trim().length < 2) next.firstName = w.nameErr;
    if (!/^\+?[0-9 ().-]{6,}$/.test(values.phone.trim())) next.phone = w.phoneErr;
    if (values.email.trim() && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(values.email.trim())) next.email = w.emailErr;
    if (values.message.trim().length < 15) next.message = jb.errors.message;
    if (!values.consent) next.consent = w.consentError;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setStatus("sending");
    setErrors({});

    try {
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          type: "job",
          /* Canonical French: the offer's own title, or the spontaneous label. */
          prestation: offer ?? "Candidature spontanée",
          message: values.message.trim(),
          name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          clientType: "particulier",
        }),
      });
      if (response.status === 429) {
        setStatus("idle");
        setErrors({ consent: jb.errors.rateLimited });
        return;
      }
      const data = (await response.json()) as { ok?: boolean; id?: string };
      if (!response.ok || !data.ok || !data.id) throw new Error("request failed");
      setReference(data.id.slice(0, 8).toUpperCase());
      setStatus("sent");
    } catch {
      setStatus("idle");
      setErrors({ consent: jb.errors.send });
    }
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      {/* The openings — only the ones that exist */}
      <section aria-labelledby="offers-heading" className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="offers-heading" className="font-display text-[1.7rem] leading-tight font-medium tracking-tight text-navy-900 lg:text-[2rem]">
            {jb.offersTitle}
          </h2>

          {hasJobs() ? (
            <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2" role="list">
              {jobs.map((job) => {
                const copy = jb.offers[job.id];
                const tasks = job.tasks.map((key) => jb.tasks[key]).filter(Boolean);
                const requirements = job.requirements.map((key) => jb.requirements[key]).filter(Boolean);
                return (
                  <Reveal as="li" key={job.id} className="flex h-full flex-col border border-line bg-white p-7 transition-colors hover:border-navy-300">
                    <div className="flex flex-wrap items-center gap-3">
                      <Briefcase size={16} className="text-signal-600" aria-hidden="true" />
                      <h3 className="font-display text-[1.15rem] leading-snug font-medium tracking-tight text-navy-900">{copy?.title ?? job.label}</h3>
                    </div>
                    {copy?.lede ? <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{copy.lede}</p> : null}

                    {/* One line per fact the owner supplied — nothing else. */}
                    <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[13px]">
                      {[
                        { k: "contract", label: jb.contracts.cdd, v: job.contract ? (contracts[job.contract] ?? job.contract) : null },
                        { k: "city", label: jb.cityLabel, v: job.city },
                        { k: "closing", label: jb.closingLabel(""), v: job.closingDate ? jb.closingLabel(job.closingDate) : null },
                      ]
                        .filter((row): row is { k: string; label: string; v: string } => row.v !== null)
                        .map((row) => (
                          <div key={row.k} className="flex items-center gap-2 text-ink">
                            {row.k === "city" ? <MapPin size={13} className="text-mute" aria-hidden="true" /> : null}
                            <dt className="sr-only">{row.label}</dt>
                            <dd>{row.v}</dd>
                          </div>
                        ))}
                    </dl>

                    {tasks.length ? (
                      <div className="mt-5 border-t border-line pt-5">
                        <p className="text-[12px] font-medium text-mute">{jb.tasksTitle}</p>
                        <ul className="mt-3 space-y-1.5" role="list">
                          {tasks.map((entry) => (
                            <li key={entry} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-signal-500" aria-hidden="true" />
                              {entry}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {requirements.length ? (
                      <div className="mt-5 border-t border-line pt-5">
                        <p className="text-[12px] font-medium text-mute">{jb.requirementsTitle}</p>
                        <ul className="mt-3 space-y-1.5" role="list">
                          {requirements.map((entry) => (
                            <li key={entry} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-success" aria-hidden="true" />
                              {entry}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        onClick={() => {
                          setOffer(job.label);
                          document.getElementById("jobs-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
                        }}
                        className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                      >
                        {jb.applyCta}
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          ) : (
            /* Nothing is open: say so, and keep the spontaneous path. */
            <div className="mt-8 max-w-2xl border border-line bg-paper/60 p-7">
              <p className="font-display text-[1.05rem] leading-snug font-medium tracking-tight text-navy-900">{jb.emptyTitle}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{jb.emptyBody}</p>
            </div>
          )}
        </div>
      </section>

      {/* The application */}
      <section aria-labelledby="apply-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="apply-heading" className="font-display text-[1.5rem] leading-tight font-medium tracking-tight text-navy-900 lg:text-[1.8rem]">
                {jb.spontaneousTitle}
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{jb.spontaneousBody}</p>
              {offer ? (
                <p className="mt-5 border-l-2 border-signal-500 pl-4 text-[13px] text-ink">
                  {jb.applyCta} : <span className="font-semibold">{offer}</span>
                </p>
              ) : null}
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <div id="jobs-form" className="border border-line bg-white p-7 lg:p-9">
                {status === "sent" ? (
                  <div role="status">
                    <p className="flex items-center gap-2.5 font-display text-[1.1rem] font-medium tracking-tight text-navy-900">
                      <Check size={17} className="text-success" aria-hidden="true" />
                      {jb.sentTitle}
                    </p>
                    <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{jb.sentBody}</p>
                    {reference ? <p className="mt-4 text-[12.5px] text-ink">{jb.sentReference(reference)}</p> : null}
                    <button
                      type="button"
                      onClick={() => {
                        setValues(EMPTY);
                        setOffer(null);
                        setStatus("idle");
                        setReference(null);
                      }}
                      className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                    >
                      {jb.againLabel}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="block" htmlFor="job-first">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.firstName}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input id="job-first" className={inputClass} value={values.firstName} onChange={set("firstName")} autoComplete="given-name" />
                      </label>
                      <label className="block" htmlFor="job-last">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.lastName}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input id="job-last" className={inputClass} value={values.lastName} onChange={set("lastName")} autoComplete="family-name" />
                      </label>
                    </div>
                    {errors.firstName ? <p className="text-[12.5px] text-error" role="alert">{errors.firstName}</p> : null}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="block" htmlFor="job-phone">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.phone}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input id="job-phone" type="tel" className={inputClass} value={values.phone} onChange={set("phone")} placeholder={w.phonePh} autoComplete="tel" />
                      </label>
                      <label className="block" htmlFor="job-email">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">{dict.accounts.emailLabel}</span>
                        <input id="job-email" type="email" className={inputClass} value={values.email} onChange={set("email")} placeholder={w.emailPh} autoComplete="email" />
                      </label>
                    </div>
                    {errors.phone ? <p className="text-[12.5px] text-error" role="alert">{errors.phone}</p> : null}
                    {errors.email ? <p className="text-[12.5px] text-error" role="alert">{errors.email}</p> : null}

                    <label className="block" htmlFor="job-message">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {jb.messageLabel}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <textarea
                        id="job-message"
                        rows={6}
                        className={`${inputClass} resize-y`}
                        value={values.message}
                        onChange={set("message")}
                        placeholder={jb.messagePlaceholder}
                        maxLength={3000}
                      />
                    </label>
                    {errors.message ? <p className="text-[12.5px] text-error" role="alert">{errors.message}</p> : null}

                    <label className="flex cursor-pointer items-start gap-3 pt-1" htmlFor="job-consent">
                      <input
                        id="job-consent"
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
                    {errors.consent ? <p className="text-[12.5px] text-error" role="alert">{errors.consent}</p> : null}

                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px disabled:cursor-wait disabled:opacity-70"
                    >
                      {status === "sending" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Send size={14} aria-hidden="true" />}
                      {status === "sending" ? jb.submitting : jb.submit}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Back to the pilots' door — the two pages answer different questions. */}
      <section className="bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-paper/50 p-7">
            <p className="max-w-xl text-[13.5px] leading-relaxed text-ink-soft">{dict.join.lede}</p>
            <Link
              to={PATHS.join}
              className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-6 py-3 text-[13px] font-medium text-ink transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
            >
              {dict.routes.join.title}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
