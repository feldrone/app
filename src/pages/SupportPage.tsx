import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict, type Dictionary } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { company } from "../data/company";
import { supportApiValue, visibleSupportConcerns, type SupportConcern } from "../data/support";
import { openWizard } from "../utils/wizard";
import { cn } from "../utils/cn";
import { authHeaders } from "../lib/supabase";

/**
 * `/support` — the page for a request that already exists (phase 5).
 *
 * Two doors at the top: "Je suis déjà client" scrolls to the form below, and
 * "Je découvre vos services" opens the project wizard, so a first-time visitor is
 * not asked to describe a mission they have not booked yet.
 *
 * "Votre demande concerne" lists only the concerns the company offers
 * (`visibleSupportConcerns()`): prestation always, location while LOCATION is
 * "oui", formation only if FORMATION becomes "oui" — today it does not, so the
 * concern and its eight topics stay in the data and out of the page. Each concern
 * carries its own topic list, and the chosen pair is sent to the API in the
 * existing free-text `prestation` field as a canonical French label
 * ("Location — Casse ou remplacement"), so the register stays easy to triage
 * whatever language the visitor wrote in. No API change, no new column.
 *
 * The form is name, phone, e-mail, an optional reference and the message —
 * `type: "support"`, the same validation rules as the server
 * (`lib/quote-core.mjs`), the same honeypot, the same offline fallback: if the
 * API is not there (404/405), cannot keep the request (503) or the network
 * fails, the visitor gets a pre-filled e-mail and the phone number, and is told
 * plainly that nothing was sent.
 */
const API_ENDPOINT = "/api/quote";

type Values = { name: string; phone: string; email: string; reference: string; message: string; website: string };
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "offline";

const EMPTY: Values = { name: "", phone: "", email: "", reference: "", message: "", website: "" };

const digits = (value: string) => (value.match(/\d/g) ?? []).length;

/** Same rules as the server, in the visitor's language. */
function validate(values: Values, e: Dictionary["support"]["form"]["errors"]): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  if (!name) errors.name = e.nameRequired;
  else if (name.length < 2 || name.length > 80) errors.name = e.nameLength;

  const phone = values.phone.trim();
  if (!phone) errors.phone = e.phoneRequired;
  else if (!/^[+0-9][0-9 ().+/–-]{5,19}$/.test(phone) || digits(phone) < 8 || digits(phone) > 15)
    errors.phone = e.phoneInvalid;

  const email = values.email.trim();
  if (!email) errors.email = e.emailRequired;
  else if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = e.emailInvalid;

  if (values.reference.trim().length > 64) errors.reference = e.referenceLength;

  const message = values.message.trim();
  if (!message) errors.message = e.messageRequired;
  else if (message.length < 15) errors.message = e.messageShort;
  else if (message.length > 3000) errors.message = e.messageLong;

  return errors;
}

export default function SupportPage() {
  const dict = useDict();
  const t = dict.support;
  const c = dict.routes.common;
  const uid = useId();
  const concerns = visibleSupportConcerns();
  const [concern, setConcern] = useState<SupportConcern | null>(concerns[0] ?? null);
  const [topic, setTopic] = useState<string>("");
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reference, setReference] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  /* The first topic of a concern is selected as soon as the concern changes, so
     the payload always carries a topic label and the radio group is never in a
     half-chosen state. */
  useEffect(() => {
    setTopic(concern?.topics[0]?.id ?? "");
  }, [concern]);

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.support,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.title },
      ]),
    ],
  });

  const idOf = (name: keyof Values) => `${uid}-${name}`;
  const set = (name: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((previous) => ({ ...previous, [name]: event.target.value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const blur = (name: keyof Values) => () => {
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validate(values, t.form.errors)[name] }));
  };

  /* Topic labels live in a per-concern object, so the lookup goes through a
     `Record<string, string>` view: the ids come from `src/data/support.ts` and
     `check:i18n` guarantees the three dictionaries carry the same keys. */
  const topicLabels: Record<string, string> = concern ? (t.topics[concern.id] as Record<string, string>) : {};
  const topicLabel = topic ? (topicLabels[topic] ?? "") : "";
  const canonical = concern ? supportApiValue(concern, topic) : "";

  const goToFaq = () => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const mailtoHref = () => {
    const subject = t.form.mailtoSubject(topicLabel || t.concernTitle);
    const body = [
      `${t.form.name}: ${values.name}`,
      `${t.form.phone}: ${values.phone}`,
      `${t.form.email}: ${values.email}`,
      values.reference ? `${t.form.reference}: ${values.reference}` : "",
      canonical ? `${t.concernTitle}: ${canonical}` : "",
      "",
      values.message,
    ]
      .filter((line) => line !== "")
      .join("\n");
    return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validate(values, t.form.errors);
    if (Object.keys(validation).length > 0) {
      setTouched({ name: true, phone: true, email: true, reference: true, message: true });
      setErrors(validation);
      statusRef.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    setStatus("submitting");
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        /* Phase 9 — a connected client's request is linked to their account:
           the API derives the user from this token, never from a field. Empty
           when accounts are off or nobody is connected. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          type: "support",
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          // The concern + topic ride in the existing free-text field, so the
          // register and the notification e-mail say what the request is about.
          prestation: canonical || undefined,
          reference: values.reference.trim() || undefined,
          message: values.message.trim(),
          website: values.website,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (response.ok) {
        const data = (await response.json().catch(() => null)) as { id?: string } | null;
        setReference(data?.id ? data.id.slice(0, 8).toUpperCase() : null);
        setStatus("success");
        setValues(EMPTY);
        setTouched({});
        setErrors({});
      } else if (response.status === 429) {
        setStatus("error");
        setErrors({ message: t.form.errors.rateLimited });
      } else if (response.status === 404 || response.status === 405 || response.status === 503) {
        // No API here, or the API cannot keep the request: nothing was sent, so
        // the visitor gets the direct channels instead of a success screen.
        setStatus("offline");
      } else {
        const data = (await response.json().catch(() => null)) as { fields?: Errors } | null;
        setStatus("error");
        if (data?.fields && Object.keys(data.fields).length > 0) setErrors(validate(values, t.form.errors));
      }
    } catch {
      setStatus("offline");
    }
    statusRef.current?.scrollIntoView({ block: "nearest" });
  };

  const fieldProps = (name: keyof Values) => ({
    id: idOf(name),
    name,
    onChange: set(name),
    onBlur: blur(name),
    "aria-invalid": Boolean(touched[name] && errors[name]) || undefined,
    "aria-describedby": errors[name] && touched[name] ? `${idOf(name)}-error` : undefined,
  });

  const inputClass = (name: keyof Values) =>
    cn(
      "w-full border bg-white px-4 py-3 text-[14px] text-ink transition-colors outline-none placeholder:text-mute",
      touched[name] && errors[name] ? "border-error" : "border-line-strong focus:border-navy-900",
    );

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} crumbs={[{ label: t.eyebrow }]}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={goToFaq}
            className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
          >
            {t.alreadyClient}
          </button>
          <button
            type="button"
            onClick={() => openWizard()}
            className="inline-flex min-h-11 items-center justify-center border border-line-strong px-6 py-3 text-[13.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
          >
            {t.discover}
          </button>
        </div>
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="support-form-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div ref={formRef} className="lg:col-span-7">
              <div
                ref={statusRef}
                id="support-form"
                className="border border-line bg-white p-7 sm:p-9"
              >
                <h2 id="support-form-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                  {t.concernTitle}
                </h2>

                {concerns.length > 0 ? (
                  <fieldset className="mt-5 border-0 p-0">
                    <legend className="sr-only">{t.concernTitle}</legend>
                    <div className="flex flex-wrap gap-2.5">
                      {concerns.map((entry) => {
                        const active = concern?.id === entry.id;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setConcern(entry)}
                            className={cn(
                              "inline-flex min-h-11 items-center border px-4 py-2.5 text-[13px] font-medium transition-colors",
                              active
                                ? "border-navy-900 bg-navy-900 text-white"
                                : "border-line-strong text-navy-900 hover:border-navy-900 hover:bg-paper",
                            )}
                          >
                            {t.concerns[entry.id]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                ) : null}

                {concern ? (
                  <fieldset className="mt-6 border-0 p-0">
                    <legend className="text-[12px] font-medium text-mute">{t.topicTitle}</legend>
                    <div className="mt-3 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2">
                      {concern.topics.map((entry) => {
                        const active = topic === entry.id;
                        return (
                          <label
                            key={entry.id}
                            className={cn(
                              "flex min-h-11 cursor-pointer items-center gap-3 bg-white px-4 py-3 text-[13px] transition-colors",
                              active ? "text-navy-900" : "text-ink-soft hover:bg-paper",
                            )}
                          >
                            <input
                              type="radio"
                              name="support-topic"
                              value={entry.id}
                              checked={active}
                              onChange={() => setTopic(entry.id)}
                              className="accent-navy-900"
                            />
                            {topicLabels[entry.id]}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ) : null}

                {status === "success" ? (
                  <div role="status" className="mt-8 border-t border-line pt-7">
                    <CheckCircle2 size={30} className="text-success" aria-hidden="true" />
                    <h3 className="mt-4 font-display text-[1.25rem] font-medium tracking-tight text-navy-900">
                      {t.form.successTitle}
                    </h3>
                    {reference ? <p className="mt-2 text-[13px] text-mute tabular-nums">{t.form.successRef(reference)}</p> : null}
                    <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{t.form.successBody}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("idle");
                        setReference(null);
                      }}
                      className="mt-6 inline-flex min-h-11 items-center border border-line-strong px-5 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      {t.form.successAgain}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-8 border-t border-line pt-7">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor={idOf("name")} className="block text-[12.5px] font-medium text-ink">
                          {t.form.name} <span className="text-signal-700">*</span>
                        </label>
                        <input
                          {...fieldProps("name")}
                          type="text"
                          autoComplete="name"
                          placeholder={t.form.namePlaceholder}
                          value={values.name}
                          className={cn(inputClass("name"), "mt-2")}
                        />
                        {touched.name && errors.name ? (
                          <p id={`${idOf("name")}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
                            <AlertCircle size={13} aria-hidden="true" />
                            {errors.name}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label htmlFor={idOf("phone")} className="block text-[12.5px] font-medium text-ink">
                          {t.form.phone} <span className="text-signal-700">*</span>
                        </label>
                        <input
                          {...fieldProps("phone")}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          dir="ltr"
                          placeholder={t.form.phonePlaceholder}
                          value={values.phone}
                          className={cn(inputClass("phone"), "mt-2")}
                        />
                        {touched.phone && errors.phone ? (
                          <p id={`${idOf("phone")}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
                            <AlertCircle size={13} aria-hidden="true" />
                            {errors.phone}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label htmlFor={idOf("email")} className="block text-[12.5px] font-medium text-ink">
                          {t.form.email} <span className="text-signal-700">*</span>
                        </label>
                        <input
                          {...fieldProps("email")}
                          type="email"
                          autoComplete="email"
                          dir="ltr"
                          placeholder={t.form.emailPlaceholder}
                          value={values.email}
                          className={cn(inputClass("email"), "mt-2")}
                        />
                        {touched.email && errors.email ? (
                          <p id={`${idOf("email")}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
                            <AlertCircle size={13} aria-hidden="true" />
                            {errors.email}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label htmlFor={idOf("reference")} className="block text-[12.5px] font-medium text-ink">
                          {t.form.reference}
                        </label>
                        <input
                          {...fieldProps("reference")}
                          type="text"
                          dir="ltr"
                          placeholder={t.form.referencePlaceholder}
                          value={values.reference}
                          className={cn(inputClass("reference"), "mt-2")}
                        />
                        <p className="mt-2 text-[11.5px] leading-relaxed text-mute">{t.form.referenceHint}</p>
                        {touched.reference && errors.reference ? (
                          <p id={`${idOf("reference")}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
                            <AlertCircle size={13} aria-hidden="true" />
                            {errors.reference}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-5">
                      <label htmlFor={idOf("message")} className="block text-[12.5px] font-medium text-ink">
                        {t.form.message} <span className="text-signal-700">*</span>
                      </label>
                      <textarea
                        {...fieldProps("message")}
                        rows={5}
                        placeholder={t.form.messagePlaceholder}
                        value={values.message}
                        className={cn(inputClass("message"), "mt-2 resize-y")}
                      />
                      {touched.message && errors.message ? (
                        <p id={`${idOf("message")}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
                          <AlertCircle size={13} aria-hidden="true" />
                          {errors.message}
                        </p>
                      ) : null}
                    </div>

                    {/* Honeypot — invisible, out of the tab order, still posted. */}
                    <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
                      <label htmlFor={idOf("website")}>{t.form.honeypot}</label>
                      <input
                        id={idOf("website")}
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={values.website}
                        onChange={set("website")}
                      />
                    </div>

                    {status === "error" ? (
                      <div role="alert" className="mt-6 border border-error/40 bg-white p-5">
                        <p className="flex items-center gap-2 font-display text-[14px] font-semibold text-error">
                          <AlertCircle size={16} aria-hidden="true" />
                          {t.form.errorTitle}
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{t.form.errorBody}</p>
                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                          <a href={mailtoHref()} className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4">
                            <Mail size={14} className="text-signal-600" aria-hidden="true" />
                            {t.form.offlineEmail}
                          </a>
                          <a href={`tel:${company.phoneHref}`} className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4">
                            <Phone size={14} className="text-signal-600" aria-hidden="true" />
                            <span dir="ltr" className="inline-block">{company.phone}</span>
                          </a>
                        </div>
                      </div>
                    ) : null}

                    {status === "offline" ? (
                      <div role="alert" className="mt-6 border border-line-strong bg-paper p-5">
                        <p className="font-display text-[14px] font-semibold text-navy-900">{t.form.offlineTitle}</p>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{t.form.offlineBody(company.phone)}</p>
                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                          <a href={mailtoHref()} className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4">
                            <Mail size={14} className="text-signal-600" aria-hidden="true" />
                            {t.form.offlineEmail}
                          </a>
                          <a
                            href={`https://wa.me/${company.phoneHref.replace("+", "")}?text=${encodeURIComponent(`Support — ${topicLabel || ""}`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4"
                          >
                            <MessageCircle size={14} className="text-signal-600" aria-hidden="true" />
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-60 active:translate-y-px"
                      >
                        {status === "submitting" ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : null}
                        {status === "submitting" ? t.form.submitting : t.form.submit}
                      </button>
                      <p className="text-[11.5px] leading-relaxed text-mute">
                        {t.form.required} <span className="text-signal-700">*</span> {t.form.footnote}
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className="border border-line bg-white p-7">
                  <h2 className="font-display text-[1.05rem] font-medium tracking-tight text-navy-900">{t.faqTitle}</h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{t.lede}</p>
                  <Link
                    to="/contact#faq"
                    className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                  >
                    {t.faqLink}
                  </Link>
                  <div className="mt-7 border-t border-line pt-6">
                    <p className="text-[12px] font-medium text-mute">{c.contactCta}</p>
                    <a
                      href={`tel:${company.phoneHref}`}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
                    >
                      <Phone size={15} className="text-signal-600" aria-hidden="true" />
                      <span dir="ltr" className="inline-block">{company.phone}</span>
                    </a>
                    <a
                      href={`mailto:${company.email}`}
                      className="mt-1 inline-flex min-h-11 items-center gap-2 break-all text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
                    >
                      <Mail size={15} className="text-signal-600" aria-hidden="true" />
                      {company.email}
                    </a>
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
