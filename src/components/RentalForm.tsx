import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { company } from "../data/company";
import { RENTAL_ACCESSORIES, RENTAL_CONDITIONS_URL, publishedFleet } from "../data/fleet";
import { useDict, type Dictionary } from "../i18n";
import { openWizard } from "../utils/wizard";
import { cn } from "../utils/cn";
import { authHeaders } from "../lib/supabase";

/**
 * The rental booking form (phase 6) — `type: "rental"`.
 *
 * Fields: the drone (or "Conseillez-moi" when the visitor wants advice, which is
 * also the only option while the fleet is empty), the start date, the duration,
 * the accessories, the wilaya, the contact details, the message, and the box
 * stating that the rental happens under operational supervision. The conditions
 * box appears only when conditions really exist (`RENTAL_CONDITIONS_URL`).
 *
 * Payload contract: the server requires `wilaya`, `startDate` and `duration` for
 * a rental, plus identity for every type but `notify`. The chosen drone and the
 * accessories ride in the existing free-text fields — `prestation` for the
 * canonical French model label, and one extra line in `message` for the
 * accessories — so no column, no endpoint and no register view had to change.
 *
 * Validation mirrors `lib/quote-core.mjs` rule for rule, in the visitor's
 * language; the honeypot still ships as `website`; and when the API is absent
 * (404/405), cannot keep the request (503) or the network fails, the visitor is
 * told plainly that nothing was sent and gets a pre-filled e-mail, WhatsApp and
 * the phone number.
 */
const API_ENDPOINT = "/api/quote";

/** Canonical French label sent when the visitor asks for advice instead of a
 *  model — the register must read the same value in every language. */
const ADVICE_API_VALUE = "Conseillez-moi";

/** Canonical French duration labels — the register reads the same in any language. */
const DURATION_IDS = ["1-jour", "2-jours", "3-jours", "1-semaine", "2-semaines", "1-mois", "autre"] as const;
const DURATION_API: Record<string, string> = {
  "1-jour": "1 jour",
  "2-jours": "2 jours",
  "3-jours": "3 jours",
  "1-semaine": "1 semaine",
  "2-semaines": "2 semaines",
  "1-mois": "1 mois",
  autre: "Autre durée",
};

type Values = {
  drone: string;
  startDate: string;
  duration: string;
  wilaya: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
  conditions: boolean;
  website: string;
};
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "offline";

const digits = (value: string) => (value.match(/\d/g) ?? []).length;

function validate(
  values: Values,
  e: Dictionary["rental"]["booking"]["errors"],
  conditionsRequired: boolean,
): Errors {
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

  if (!values.startDate) errors.startDate = e.startDateRequired;
  if (!values.duration) errors.duration = e.durationRequired;

  const wilaya = values.wilaya.trim();
  if (!wilaya) errors.wilaya = e.wilayaRequired;
  else if (wilaya.length < 2 || wilaya.length > 80) errors.wilaya = e.wilayaLength;

  if (values.message.trim().length > 3000) errors.message = e.messageLong;
  if (!values.consent) errors.consent = e.consentRequired;
  if (conditionsRequired && !values.conditions) errors.conditions = e.conditionsRequired;

  return errors;
}

export default function RentalForm({ droneId = "" }: { droneId?: string }) {
  const dict = useDict();
  const t = dict.rental.booking;
  const uid = useId();
  const fleet = publishedFleet();
  const conditionsRequired = Boolean(RENTAL_CONDITIONS_URL);
  const [values, setValues] = useState<Values>({
    drone: droneId,
    startDate: "",
    duration: "",
    wilaya: "",
    name: "",
    phone: "",
    email: "",
    message: "",
    consent: false,
    conditions: false,
    website: "",
  });
  const [chosen, setChosen] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reference, setReference] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const idOf = (name: string) => `${uid}-${name}`;
  const set = (name: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = event.target as HTMLInputElement;
    const next = target.type === "checkbox" ? target.checked : target.value;
    setValues((previous) => ({ ...previous, [name]: next }) as Values);
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const blur = (name: keyof Values) => () => {
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validate(values, t.errors, conditionsRequired)[name] }));
  };

  const droneName = (id: string) => {
    const drone = fleet.find((entry) => entry.id === id);
    if (!drone) return "";
    return dict.rental.drones[drone.id]?.name ?? drone.label;
  };
  const droneApiLabel = (id: string) => fleet.find((entry) => entry.id === id)?.label ?? "";
  const accessoryLabels = chosen.map((id) => dict.rental.packItems[id] ?? id).filter((label) => label.length > 0);

  const mailtoHref = () => {
    const body = [
      `${t.droneLabel}: ${values.drone ? droneApiLabel(values.drone) : ADVICE_API_VALUE}`,
      `${t.startDate}: ${values.startDate}`,
      `${t.durationLabel}: ${values.duration ? DURATION_API[values.duration] : ""}`,
      accessoryLabels.length > 0 ? `${t.accessoriesLabel}: ${accessoryLabels.join(", ")}` : "",
      `${t.wilaya}: ${values.wilaya}`,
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
    const validation = validate(values, t.errors, conditionsRequired);
    if (Object.keys(validation).length > 0) {
      setTouched({
        name: true, phone: true, email: true, startDate: true, duration: true, wilaya: true,
        message: true, consent: true, conditions: true,
      });
      setErrors(validation);
      statusRef.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    setStatus("submitting");
    const details = values.message.trim();
    const accessoriesLine = accessoryLabels.length > 0 ? `${t.accessoriesLabel} : ${accessoryLabels.join(", ")}` : "";
    const message = [details, accessoriesLine].filter((line) => line.length > 0).join("\n");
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
          type: "rental",
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || null,
          wilaya: values.wilaya.trim(),
          // "Location" is one of the canonical service values the API accepts.
          service: "Location",
          prestation: values.drone ? droneApiLabel(values.drone) : ADVICE_API_VALUE,
          startDate: values.startDate,
          duration: DURATION_API[values.duration] ?? values.duration,
          message,
          website: values.website,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (response.ok) {
        const data = (await response.json().catch(() => null)) as { id?: string } | null;
        setReference(data?.id ? data.id.slice(0, 8).toUpperCase() : null);
        setStatus("success");
        setValues({ ...values, startDate: "", duration: "", wilaya: "", name: "", phone: "", email: "", message: "", consent: false, conditions: false });
        setChosen([]);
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
        if (data?.fields && Object.keys(data.fields).length > 0) setErrors(validate(values, t.errors, conditionsRequired));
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
    <div ref={statusRef} id="location-form" className="border border-line bg-white p-7 sm:p-9">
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
              <label htmlFor={idOf("drone")} className="block text-[12.5px] font-medium text-ink">
                {t.droneLabel}
              </label>
              <select {...fieldProps("drone")} value={values.drone} className={cn(inputClass("drone"), "mt-2")}>
                <option value="">{t.droneAdvice}</option>
                {fleet.map((drone) => (
                  <option key={drone.id} value={drone.id}>
                    {droneName(drone.id)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={idOf("startDate")} className="block text-[12.5px] font-medium text-ink">
                {t.startDate} <span className="text-signal-700">*</span>
              </label>
              <input {...fieldProps("startDate")} type="date" value={values.startDate} className={cn(inputClass("startDate"), "mt-2")} />
              {errorLine("startDate")}
            </div>

            <div>
              <label htmlFor={idOf("duration")} className="block text-[12.5px] font-medium text-ink">
                {t.durationLabel} <span className="text-signal-700">*</span>
              </label>
              <select {...fieldProps("duration")} value={values.duration} className={cn(inputClass("duration"), "mt-2")}>
                <option value="">—</option>
                {DURATION_IDS.map((id) => (
                  <option key={id} value={id}>
                    {dict.rental.booking.durations[id]}
                  </option>
                ))}
              </select>
              {errorLine("duration")}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={idOf("wilaya")} className="block text-[12.5px] font-medium text-ink">
                {t.wilaya} <span className="text-signal-700">*</span>
              </label>
              <input
                {...fieldProps("wilaya")}
                type="text"
                placeholder={t.wilayaPlaceholder}
                value={values.wilaya}
                className={cn(inputClass("wilaya"), "mt-2")}
              />
              {errorLine("wilaya")}
            </div>

            {RENTAL_ACCESSORIES.length > 0 ? (
              <fieldset className="border-0 p-0 sm:col-span-2">
                <legend className="text-[12.5px] font-medium text-ink">{t.accessoriesLabel}</legend>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {RENTAL_ACCESSORIES.map((accessory) => {
                    const active = chosen.includes(accessory.id);
                    return (
                      <button
                        key={accessory.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setChosen((previous) =>
                            previous.includes(accessory.id)
                              ? previous.filter((id) => id !== accessory.id)
                              : [...previous, accessory.id],
                          )
                        }
                        className={cn(
                          "inline-flex min-h-11 items-center border px-4 py-2.5 text-[12.5px] font-medium transition-colors",
                          active
                            ? "border-navy-900 bg-navy-900 text-white"
                            : "border-line-strong text-navy-900 hover:border-navy-900 hover:bg-paper",
                        )}
                      >
                        {dict.rental.packItems[accessory.id] ?? accessory.id}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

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

          <div className="mt-6 space-y-3">
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-ink">
              <input
                {...fieldProps("consent")}
                type="checkbox"
                checked={values.consent}
                className="mt-1 accent-navy-900"
              />
              <span>
                {t.consent} <span className="text-signal-700">*</span>
              </span>
            </label>
            {errorLine("consent")}

            {conditionsRequired ? (
              <>
                <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-ink">
                  <input
                    {...fieldProps("conditions")}
                    type="checkbox"
                    checked={values.conditions}
                    className="mt-1 accent-navy-900"
                  />
                  <span>
                    <a
                      href={RENTAL_CONDITIONS_URL ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4 transition-colors hover:text-navy-900"
                    >
                      {t.conditions}
                    </a>{" "}
                    <span className="text-signal-700">*</span>
                  </span>
                </label>
                {errorLine("conditions")}
              </>
            ) : null}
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
            <button
              type="button"
              onClick={() => openWizard("Location")}
              className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {dict.rental.otherModel}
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
