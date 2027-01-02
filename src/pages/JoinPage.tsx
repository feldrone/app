import { useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { API_ENDPOINT } from "../components/ProjectWizard";
import { authHeaders } from "../lib/supabase";
import { COVERAGE } from "../data/coverage";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

type Values = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  wilaya: string;
  drone: string;
  authorisations: string;
  experience: string;
  consent: boolean;
};

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  wilaya: "",
  drone: "",
  authorisations: "",
  experience: "",
  consent: false,
};

type Errors = Partial<Record<keyof Values, string>>;

/**
 * `/rejoindre` — the pilot network (phase 10).
 *
 * A profile, not a promise: the page collects what a pilot flies, the papers
 * they hold, where they work and what they have done, and says out loud that no
 * mission, no pay and no commitment follow from sending it. Nothing is claimed
 * about a network that does not exist yet — no member count, no partner, no
 * "regular missions".
 *
 * The request goes to `POST /api/quote` as `type: "pilot"`, with the drone in the
 * free-text `prestation` field and the rest in the message, labelled in French so
 * the register reads the same whatever language the pilot used.
 */
export default function JoinPage() {
  const dict = useDict();
  const j = dict.join;
  const w = dict.wizard;
  const r = dict.routes.join;
  const c = dict.routes.common;
  const wilayas = COVERAGE.map((entry) => entry.name);

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [reference, setReference] = useState<string | null>(null);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.join,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  const set =
    (key: keyof Values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const next = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
      setValues((current) => ({ ...current, [key]: next }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    };

  function validate(): boolean {
    const next: Errors = {};
    if (`${values.firstName.trim()} ${values.lastName.trim()}`.trim().length < 2) next.firstName = w.nameErr;
    if (!/^\+?[0-9 ().-]{6,}$/.test(values.phone.trim())) next.phone = w.phoneErr;
    if (values.email.trim() && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(values.email.trim())) next.email = w.emailErr;
    if (values.wilaya.trim().length < 2) next.wilaya = j.errors.wilaya;
    if (values.drone.trim().length < 2) next.drone = j.errors.drone;
    if (values.experience.trim().length < 15) next.experience = j.errors.experience;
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
        /* A connected visitor's profile is linked to their account: the API
           derives the user from this token, never from a field. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          type: "pilot",
          /* Canonical French labels, whatever the interface language. */
          prestation: values.drone.trim(),
          message: [
            `Autorisations ou certificats : ${values.authorisations.trim() || "—"}`,
            `Expérience : ${values.experience.trim()}`,
          ].join(" · "),
          wilaya: values.wilaya.trim(),
          name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          clientType: "particulier",
        }),
      });
      if (response.status === 429) {
        setStatus("idle");
        setErrors({ consent: j.errors.rateLimited });
        return;
      }
      const data = (await response.json()) as { ok?: boolean; id?: string };
      if (!response.ok || !data.ok || !data.id) throw new Error("request failed");
      setReference(data.id.slice(0, 8).toUpperCase());
      setStatus("sent");
    } catch {
      setStatus("idle");
      setErrors({ consent: j.errors.send });
    }
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="border border-line bg-white p-7 lg:p-9">
                <h2 className="font-display text-[1.25rem] leading-snug font-medium tracking-tight text-navy-900">{j.title}</h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{j.lede}</p>

                {status === "sent" ? (
                  <div className="mt-7 border border-line bg-paper/60 p-6" role="status">
                    <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                      <Check size={17} className="text-success" aria-hidden="true" />
                      {j.sentTitle}
                    </p>
                    <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{j.sentBody}</p>
                    {reference ? (
                      <p className="mt-4 text-[12.5px] text-ink">
                        {j.sentReference(reference).split(":")[0]}: <span className="font-mono font-semibold">{reference}</span>
                      </p>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setValues(EMPTY);
                        setStatus("idle");
                        setReference(null);
                      }}
                      className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                    >
                      {dict.wizard.successClose}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="mt-7 space-y-5">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="block" htmlFor="join-first">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.firstName}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input id="join-first" className={inputClass} value={values.firstName} onChange={set("firstName")} autoComplete="given-name" />
                      </label>
                      <label className="block" htmlFor="join-last">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.lastName}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input id="join-last" className={inputClass} value={values.lastName} onChange={set("lastName")} autoComplete="family-name" />
                      </label>
                    </div>
                    {errors.firstName ? <p className="text-[12.5px] text-error" role="alert">{errors.firstName}</p> : null}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="block" htmlFor="join-phone">
                        <span className="block text-[12px] font-medium tracking-wide text-ink">
                          {w.phone}
                          <span className="text-signal-600"> *</span>
                        </span>
                        <input
                          id="join-phone"
                          type="tel"
                          className={inputClass}
                          value={values.phone}
                          onChange={set("phone")}
                          placeholder={w.phonePh}
                          autoComplete="tel"
                        />
                      </label>
                      <label className="block" htmlFor="join-email">
                        {/* The label already says the field is optional. */}
                        <span className="block text-[12px] font-medium tracking-wide text-ink">{dict.accounts.emailLabel}</span>
                        <input
                          id="join-email"
                          type="email"
                          className={inputClass}
                          value={values.email}
                          onChange={set("email")}
                          placeholder={w.emailPh}
                          autoComplete="email"
                        />
                      </label>
                    </div>
                    {errors.phone ? <p className="text-[12.5px] text-error" role="alert">{errors.phone}</p> : null}
                    {errors.email ? <p className="text-[12.5px] text-error" role="alert">{errors.email}</p> : null}

                    <label className="block" htmlFor="join-wilaya">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {j.wilayaLabel}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <input id="join-wilaya" className={inputClass} value={values.wilaya} onChange={set("wilaya")} placeholder={j.wilayaPlaceholder} list="join-wilayas" />
                      {/* The covered wilayas are offered, not imposed: a pilot may
                          work somewhere the company does not fly yet. */}
                      <datalist id="join-wilayas">
                        {wilayas.map((entry) => (
                          <option key={entry} value={entry} />
                        ))}
                      </datalist>
                    </label>
                    {errors.wilaya ? <p className="text-[12.5px] text-error" role="alert">{errors.wilaya}</p> : null}

                    <label className="block" htmlFor="join-drone">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {j.droneLabel}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <input id="join-drone" className={inputClass} value={values.drone} onChange={set("drone")} placeholder={j.dronePlaceholder} maxLength={120} />
                    </label>
                    {errors.drone ? <p className="text-[12.5px] text-error" role="alert">{errors.drone}</p> : null}

                    <label className="block" htmlFor="join-authorisations">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">{j.authorisationsLabel}</span>
                      <input
                        id="join-authorisations"
                        className={inputClass}
                        value={values.authorisations}
                        onChange={set("authorisations")}
                        placeholder={j.authorisationsPlaceholder}
                        maxLength={240}
                      />
                    </label>

                    <label className="block" htmlFor="join-experience">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {j.experienceLabel}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <textarea
                        id="join-experience"
                        rows={4}
                        className={`${inputClass} resize-y`}
                        value={values.experience}
                        onChange={set("experience")}
                        placeholder={j.experiencePlaceholder}
                        maxLength={2000}
                      />
                    </label>
                    {errors.experience ? <p className="text-[12.5px] text-error" role="alert">{errors.experience}</p> : null}

                    <label className="flex cursor-pointer items-start gap-3 pt-1" htmlFor="join-consent">
                      <input
                        id="join-consent"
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
                      {status === "sending" ? j.submitting : j.submit}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className="border border-line bg-white p-7">
                  {/* No promise: the note states what the form does not commit to. */}
                  <p className="border-l-2 border-signal-500 pl-4 text-[13px] leading-relaxed text-ink-soft">{j.note}</p>

                  <div className="mt-6 border-t border-line pt-6">
                    <p className="text-[12px] font-medium text-mute">{c.ctaTitle}</p>
                    <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{c.ctaBody}</p>
                    <Link
                      to={PATHS.regulation}
                      className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                    >
                      {dict.regulation.title}
                    </Link>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
