import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { company } from "../data/company";
import { publishedProducts } from "../data/products";
import { useDict, type Dictionary } from "../i18n";
import { cn } from "../utils/cn";
import { authHeaders } from "../lib/supabase";

/**
 * The product request form (phase 7) — `type: "purchase"`.
 *
 * There is no basket and no payment on this site, so the form is the whole
 * transaction: the product (or "tell us what you are looking for" while the
 * catalogue is empty), the contact details, and the details the visitor wants to
 * add. The chosen product rides in the existing free-text `prestation` field as
 * its canonical French label, and `service` is the canonical "Vente", so the
 * register and the notification e-mail read the same in every language and no
 * endpoint changed.
 *
 * Validation mirrors `lib/quote-core.mjs` (identity is required for every type
 * but `notify`; a purchase asks nothing else), the honeypot still ships as
 * `website`, and an absent, unwilling or unreachable API produces the honest
 * offline state — a pre-filled e-mail, WhatsApp and the phone number, with the
 * plain statement that nothing was sent.
 */
const API_ENDPOINT = "/api/quote";

/** Canonical French values — the register reads the same in any language. */
const ADVICE_API_VALUE = "Demande libre";
const SALE_SERVICE = "Vente";

type Values = {
  product: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  website: string;
};
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "offline";

const digits = (value: string) => (value.match(/\d/g) ?? []).length;

function validate(values: Values, e: Dictionary["shop"]["request"]["errors"]): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  if (!name) errors.name = e.nameRequired;
  else if (name.length < 2 || name.length > 80) errors.name = e.nameLength;

  const phone = values.phone.trim();
  if (!phone) errors.phone = e.phoneRequired;
  else if (!/^[+0-9][0-9 ().+/–-]{5,19}$/.test(phone) || digits(phone) < 8 || digits(phone) > 15)
    errors.phone = e.phoneInvalid;

  const email = values.email.trim();
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = e.emailInvalid;
  if (values.message.trim().length > 3000) errors.message = e.messageLong;
  return errors;
}

export default function PurchaseForm({ productId = "" }: { productId?: string }) {
  const dict = useDict();
  const t = dict.shop.request;
  const uid = useId();
  const products = publishedProducts();
  const [values, setValues] = useState<Values>({
    product: productId,
    name: "",
    phone: "",
    email: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reference, setReference] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const idOf = (name: string) => `${uid}-${name}`;
  const set = (name: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((previous) => ({ ...previous, [name]: event.target.value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const blur = (name: keyof Values) => () => {
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validate(values, t.errors)[name] }));
  };

  const productLabel = (id: string) => products.find((product) => product.id === id)?.label ?? "";
  const productName = (id: string) => {
    const product = products.find((entry) => entry.id === id);
    return product ? (dict.shop.products[product.id]?.name ?? product.label) : "";
  };

  const mailtoHref = () => {
    const body = [
      `${t.productLabel}: ${values.product ? productLabel(values.product) : ADVICE_API_VALUE}`,
      `${t.name}: ${values.name}`,
      `${t.phone}: ${values.phone}`,
      values.email ? `${t.email}: ${values.email}` : "",
      "",
      values.message,
    ]
      .filter((line) => line !== "")
      .join("\n");
    return `mailto:${company.email}?subject=${encodeURIComponent(t.mailtoSubject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validate(values, t.errors);
    if (Object.keys(validation).length > 0) {
      setTouched({ name: true, phone: true, email: true, message: true });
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
          type: "purchase",
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || null,
          service: SALE_SERVICE,
          prestation: values.product ? productLabel(values.product) : ADVICE_API_VALUE,
          message: values.message.trim() || undefined,
          website: values.website,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (response.ok) {
        const data = (await response.json().catch(() => null)) as { id?: string } | null;
        setReference(data?.id ? data.id.slice(0, 8).toUpperCase() : null);
        setStatus("success");
        setValues((previous) => ({ ...previous, name: "", phone: "", email: "", message: "" }));
        setTouched({});
        setErrors({});
      } else if (response.status === 429) {
        setStatus("error");
        setErrors({ message: t.errors.rateLimited });
      } else if (response.status === 404 || response.status === 405 || response.status === 503) {
        setStatus("offline");
      } else {
        const data = (await response.json().catch(() => null)) as { fields?: Errors } | null;
        setStatus("error");
        if (data?.fields && Object.keys(data.fields).length > 0) setErrors(validate(values, t.errors));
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
  const errorLine = (name: keyof Values) =>
    touched[name] && errors[name] ? (
      <p id={`${idOf(name)}-error`} className="mt-2 flex items-center gap-1.5 text-[12px] text-error">
        <AlertCircle size={13} aria-hidden="true" />
        {errors[name]}
      </p>
    ) : null;

  return (
    <div ref={statusRef} id="boutique-form" className="border border-line bg-white p-7 sm:p-9">
      <h2 className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">{t.title}</h2>
      <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{t.lede}</p>

      {status === "success" ? (
        <div role="status" className="mt-7 border-t border-line pt-7">
          <CheckCircle2 size={30} className="text-success" aria-hidden="true" />
          <h3 className="mt-4 font-display text-[1.25rem] font-medium tracking-tight text-navy-900">{t.successTitle}</h3>
          {reference ? <p className="mt-2 text-[13px] text-mute tabular-nums">{t.successRef(reference)}</p> : null}
          <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{t.successBody}</p>
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setReference(null);
            }}
            className="mt-6 inline-flex min-h-11 items-center border border-line-strong px-5 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
          >
            {t.successAgain}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-7 border-t border-line pt-7">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={idOf("product")} className="block text-[12.5px] font-medium text-ink">
                {t.productLabel}
              </label>
              <select {...fieldProps("product")} value={values.product} className={cn(inputClass("product"), "mt-2")}>
                <option value="">{t.productAdvice}</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {productName(product.id)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={idOf("name")} className="block text-[12.5px] font-medium text-ink">
                {t.name} <span className="text-signal-700">*</span>
              </label>
              <input
                {...fieldProps("name")}
                type="text"
                autoComplete="name"
                placeholder={t.namePlaceholder}
                value={values.name}
                className={cn(inputClass("name"), "mt-2")}
              />
              {errorLine("name")}
            </div>

            <div>
              <label htmlFor={idOf("phone")} className="block text-[12.5px] font-medium text-ink">
                {t.phone} <span className="text-signal-700">*</span>
              </label>
              <input
                {...fieldProps("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder={t.phonePlaceholder}
                value={values.phone}
                className={cn(inputClass("phone"), "mt-2")}
              />
              {errorLine("phone")}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={idOf("email")} className="block text-[12.5px] font-medium text-ink">
                {t.email}
              </label>
              <input
                {...fieldProps("email")}
                type="email"
                autoComplete="email"
                dir="ltr"
                placeholder={t.emailPlaceholder}
                value={values.email}
                className={cn(inputClass("email"), "mt-2")}
              />
              {errorLine("email")}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={idOf("message")} className="block text-[12.5px] font-medium text-ink">
                {t.message}
              </label>
              <textarea
                {...fieldProps("message")}
                rows={4}
                placeholder={t.messagePlaceholder}
                value={values.message}
                className={cn(inputClass("message"), "mt-2 resize-y")}
              />
              {errorLine("message")}
            </div>
          </div>

          <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor={idOf("website")}>{t.honeypot}</label>
            <input id={idOf("website")} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
          </div>

          {status === "error" ? (
            <div role="alert" className="mt-6 border border-error/40 bg-white p-5">
              <p className="flex items-center gap-2 font-display text-[14px] font-semibold text-error">
                <AlertCircle size={16} aria-hidden="true" />
                {t.errorTitle}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{t.errorBody}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <a href={mailtoHref()} className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4">
                  <Mail size={14} className="text-signal-600" aria-hidden="true" />
                  {t.offlineEmail}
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
              <p className="font-display text-[14px] font-semibold text-navy-900">{t.offlineTitle}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{t.offlineBody(company.phone)}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <a href={mailtoHref()} className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-navy-900 underline underline-offset-4">
                  <Mail size={14} className="text-signal-600" aria-hidden="true" />
                  {t.offlineEmail}
                </a>
                <a
                  href={`https://wa.me/${company.phoneHref.replace("+", "")}?text=${encodeURIComponent(t.mailtoSubject)}`}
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
              {status === "submitting" ? t.submitting : t.submit}
            </button>
            <p className="text-[11.5px] leading-relaxed text-mute">
              {t.required} <span className="text-signal-700">*</span> {t.footnote}
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
