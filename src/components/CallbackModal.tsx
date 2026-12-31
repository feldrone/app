import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageCircle, X } from "lucide-react";
import { company } from "../data/company";
import { publishedServices } from "../data/sections";
import { useDict } from "../i18n";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { cn } from "../utils/cn";
import { authHeaders } from "../lib/supabase";

/**
 * `CallbackModal` — the short "call me back" request.
 *
 * It posts the same endpoint as the project wizard with `type: "callback"`, so
 * the record lands in the same register, is filtered by `/admin` (`?type=`), and
 * triggers the same company notification e-mail — with the chosen slot
 * (`matin` | `apres-midi`) labelled in the message. Only what the API really
 * requires is asked: a slot, a name and a phone number. E-mail and service stay
 * optional, and nothing is stored in the browser.
 */

const API_ENDPOINT = "/api/quote";
/** Every control a keyboard can reach, in DOM order. */
const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]):not([tabindex='-1']), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

const SLOTS = ["matin", "apres-midi"] as const;
type Slot = (typeof SLOTS)[number];

type Values = {
  slot: Slot | "";
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  service: string;
  consent: boolean;
  website: string;
};

const EMPTY: Values = { slot: "", firstName: "", lastName: "", phone: "", email: "", service: "", consent: false, website: "" };

type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "offline";

const digits = (v: string) => (v.match(/\d/g) ?? []).length;

export default function CallbackModal({
  open,
  onClose,
  initialService,
}: {
  open: boolean;
  onClose: () => void;
  /** Canonical French `apiValue`, offered as the default subject of the call. */
  initialService?: string;
}) {
  const dict = useDict();
  const t = dict.wizard;
  const c = t.callback;
  const ct = dict.contact;
  const uid = useId();
  const idOf = (name: string) => `${uid}-cb-${name}`;

  const services = useMemo(() => publishedServices(dict), [dict]);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [rateLimited, setRateLimited] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    setValues({ ...EMPTY, service: initialService ?? "" });
    setErrors({});
    setStatus("idle");
    setReference(null);
    openerRef.current = document.activeElement;
  }, [open, initialService]);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(
      () => panelRef.current?.querySelector<HTMLElement>("input:not([tabindex='-1']), select")?.focus({ preventScroll: true }),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 120,
    );
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, status]);

  const set = (name: keyof Values) => (ev: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = ev.target as HTMLInputElement;
    const next = target.type === "checkbox" ? target.checked : target.value;
    setValues((v) => ({ ...v, [name]: next }) as Values);
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const phone = values.phone.trim();
    const email = values.email.trim();
    if (!SLOTS.includes(values.slot as Slot)) e.slot = c.slotErr;
    if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80) {
      e.firstName = t.nameErr;
      e.lastName = t.nameErr;
    }
    if (!/^[+0-9][0-9 ().+/–-]{5,19}$/.test(phone) || digits(phone) < 8 || digits(phone) > 15) e.phone = t.phoneErr;
    if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120)) e.email = t.emailErr;
    if (!values.consent) e.consent = t.consentError;
    return e;
  };

  /** Tab cycling stays inside the panel while the dialog is open. */
  const trapFocus = (ev: ReactKeyboardEvent<HTMLDivElement>) => {
    if (ev.key !== "Tab") return;
    const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
      (el) => el.offsetParent !== null,
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (!active || !panelRef.current?.contains(active)) {
      ev.preventDefault();
      first.focus();
      return;
    }
    if (ev.shiftKey && active === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && active === last) {
      ev.preventDefault();
      first.focus();
    }
  };

  const close = () => {
    onClose();
    const opener = openerRef.current;
    if (!(opener instanceof HTMLElement)) return;
    opener.focus({ preventScroll: true });
    /* Same fallback as the wizard: an opener inside the closed (inert) mobile
       menu refuses focus, so the menu button takes it instead of <body>. */
    if (document.activeElement !== opener && opener.closest("#mobile-menu")) {
      document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')?.focus({ preventScroll: true });
    }
  };

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(ct.whatsappMessage(values.service, ""))}`;
  const fallbackMail = `mailto:${company.email}?subject=${encodeURIComponent(c.title)}&body=${encodeURIComponent(
    [
      `${c.slot} : ${values.slot === "matin" ? c.matin : c.apresMidi}`,
      `${t.firstName} ${t.lastName} : ${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
      `${t.phone} : ${values.phone.trim()}`,
      values.email.trim() ? `${t.t6} : ${values.email.trim()}` : "",
      values.service ? `${c.service} : ${values.service}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  )}`;

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setRateLimited(false);
    setStatus("submitting");
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch(API_ENDPOINT, {
        method: "POST",
        /* Phase 9 — a connected client's request is linked to their account:
           the API derives the user from this token, never from a field. Empty
           when accounts are off or nobody is connected. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          type: "callback",
          name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || null,
          service: values.service || null,
          slot: values.slot,
          website: values.website,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { id?: string } | null;
        setReference(data?.id ? data.id.slice(0, 8).toUpperCase() : null);
        setStatus("success");
      } else if (res.status === 429) {
        setRateLimited(true);
        setStatus("error");
      } else if (res.status === 404 || res.status === 405 || res.status === 503) {
        setStatus("offline");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("offline");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-900/60 sm:hidden" onClick={close} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idOf("title")}
        ref={panelRef}
        onKeyDown={trapFocus}
        className="relative flex w-full flex-col overflow-y-auto bg-paper border border-line-strong shadow-[0_24px_60px_-24px_rgba(14,31,48,0.45)] sm:h-auto sm:max-h-[92dvh] sm:max-w-[460px]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id={idOf("title")} className="font-display text-[19px] leading-tight font-semibold text-ink">
            {status === "success" ? c.success : status === "idle" || status === "submitting" ? c.title : t.errorTitle}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={t.close}
            className="-me-1 shrink-0 border border-transparent p-2 text-mute transition-colors hover:border-line-strong hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {status === "success" ? (
          <div className="px-5 py-6">
            <CheckCircle2 size={26} aria-hidden="true" className="text-signal-700" />
            <p className="mt-4 text-[14px] leading-7 text-ink-soft">{c.success}</p>
            {reference ? <p className="mt-2 text-[13px] text-mute">{t.successRef(reference)}</p> : null}
            <button
              type="button"
              onClick={close}
              className="mt-6 w-full border border-navy-900 bg-navy-900 px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800"
            >
              {t.successClose}
            </button>
          </div>
        ) : status === "error" || status === "offline" ? (
          <div className="px-5 py-6">
            <AlertCircle size={26} aria-hidden="true" className="text-error" />
            {status === "error" && rateLimited ? <p role="alert" className="mt-4 text-[14px] font-medium leading-7 text-error">{t.rateLimited}</p> : null}
            <p className="mt-4 text-[14px] leading-7 text-ink-soft">{t.errorBody}</p>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href={fallbackMail}
                className="inline-flex items-center justify-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800"
              >
                <Mail size={15} aria-hidden="true" /> {t.fallbackEmail}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-line-strong px-5 py-3 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900"
              >
                <MessageCircle size={15} aria-hidden="true" /> {t.fallbackWhatsapp}
              </a>
              <button type="button" onClick={() => setStatus("idle")} className="text-[13px] font-medium text-navy-900 underline underline-offset-4">
                {t.back}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="px-5 py-6">
            <fieldset>
              <legend className="mb-3 block text-[13px] font-medium text-navy-900">
                {c.slot} <span className="text-signal-700" aria-hidden="true">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                {SLOTS.map((slot) => (
                  <label
                    key={slot}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 border px-4 py-3 text-[14px] transition-colors",
                      values.slot === slot ? "border-navy-900 bg-white text-ink" : "border-line-strong text-ink-soft hover:border-navy-900/40",
                    )}
                  >
                    <input type="radio" name={idOf("slot")} value={slot} checked={values.slot === slot} onChange={set("slot")} className="size-4 accent-navy-900" />
                    {slot === "matin" ? c.matin : c.apresMidi}
                  </label>
                ))}
              </div>
              {errors.slot ? (
                <p id={idOf("slot-error")} role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-error">
                  <AlertCircle size={14} aria-hidden="true" /> {errors.slot}
                </p>
              ) : null}
            </fieldset>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field id={idOf("firstName")} label={t.firstName} required value={values.firstName} error={errors.firstName} onChange={set("firstName")} maxLength={80} autoComplete="given-name" />
              <Field id={idOf("lastName")} label={t.lastName} required value={values.lastName} error={errors.lastName} onChange={set("lastName")} maxLength={80} autoComplete="family-name" />
            </div>
            <div className="mt-5">
              <Field id={idOf("phone")} label={t.phone} type="tel" required value={values.phone} error={errors.phone} onChange={set("phone")} placeholder={t.phonePh} maxLength={32} autoComplete="tel" inputMode="tel" />
            </div>
            <div className="mt-5">
              <Field id={idOf("email")} label={t.t6} type="email" value={values.email} error={errors.email} onChange={set("email")} placeholder={t.emailPh} maxLength={120} autoComplete="email" inputMode="email" />
            </div>
            <div className="mt-5">
              <label htmlFor={idOf("service")} className="mb-2 block text-[13px] font-medium text-navy-900">
                {c.service}
              </label>
              <select
                id={idOf("service")}
                value={values.service}
                onChange={set("service")}
                className={cn(
                  "w-full appearance-none border bg-white px-3.5 py-3 text-[14px] outline-none transition-colors focus:border-navy-900",
                  values.service ? "text-ink" : "text-mute",
                  errors.service ? "border-error" : "border-line-strong",
                )}
              >
                <option value="">—</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.apiValue}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  id={idOf("consent")}
                  type="checkbox"
                  checked={values.consent}
                  onChange={set("consent")}
                  aria-required="true"
                  aria-invalid={errors.consent ? true : undefined}
                  className="mt-0.5 size-4 shrink-0 accent-navy-900"
                />
                <span className="text-[13px] leading-6 text-ink-soft">
                  {t.consent}{" "}
                  <Link to={PATHS.data} onClick={close} className="font-medium text-navy-900 underline underline-offset-4">
                    {t.consentLink}
                  </Link>
                </span>
              </label>
              {errors.consent ? (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-error">
                  <AlertCircle size={14} aria-hidden="true" /> {errors.consent}
                </p>
              ) : null}
            </div>

            <div className="hidden" aria-hidden="true">
              <label htmlFor={idOf("website")}>{ct.form.honeypot}</label>
              <input id={idOf("website")} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3.5 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
            >
              {status === "submitting" ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
              {c.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  error,
  required,
  onChange,
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  onChange: (ev: ChangeEvent<HTMLInputElement>) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-navy-900">
        {label} {required ? <span className="text-signal-700" aria-hidden="true">*</span> : null}
      </label>
      <input
        id={id}
        value={value}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={onChange}
        {...rest}
        className={cn(
          "w-full border-0 border-b bg-transparent px-0.5 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-mute focus:border-navy-900",
          error ? "border-error" : "border-line-strong",
        )}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-error">
          <AlertCircle size={14} aria-hidden="true" /> {error}
        </p>
      ) : null}
    </div>
  );
}
