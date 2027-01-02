import { wilayaName } from "../lib/wilayaName";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Mail, MessageCircle, X } from "lucide-react";
import { company } from "../data/company";
import { FEATURES, isBudgetId } from "../data/features";
import { publishedServices } from "../data/sections";
import { useDict, type Dictionary } from "../i18n";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { MIN_PASSWORD_LENGTH, authHeaders, signUp, useSession } from "../lib/supabase";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { cn } from "../utils/cn";

/**
 * `ProjectWizard` — the guided project request.
 *
 * One component, two mounts:
 *   · as a dialog, opened from any "Demander un devis" in the site (the host
 *     lives in `WizardHost`, mounted once at shell level);
 *   · inline on `/devis`, where the page embeds the same steps instead of a
 *     separate form, so there is exactly one request journey to maintain.
 *
 * Contract with the API (`POST /api/quote`, see `lib/quote-core.mjs`):
 * `type: "quote"` plus the base fields the endpoint has always required
 * (name, phone, wilaya, service, message ≥ 15) and the wizard's structured
 * extras (projectName, location, timing, budget, clientType, taxId). Budget
 * comes from the owner's closed list in `src/data/features.ts`; the honeypot
 * field `website` still ships, and the success state still shows the reference
 * the server returned. When the request cannot be stored — no API here (404 /
 * 405), no durable store (503), a timeout — nothing is claimed as sent: the
 * visitor gets the direct e-mail and WhatsApp channels instead.
 *
 * The password step exists but stays invisible until the Supabase variables are
 * set (`src/lib/accounts.ts`): section 0 answers COMPTES_CLIENTS "oui", and the
 * spec activates it when the keys exist. A password is never posted to the
 * quote endpoint and never written to the draft.
 */

/** One endpoint for every request type — the register stays in one place. */
export const API_ENDPOINT = "/api/quote";
/** Session-scoped draft: cleared with the tab, never a cookie, never synced. */
const DRAFT_KEY = "fel-drone:wizard-draft";
const DESC_MAX = 2000;

/** Every control a keyboard can reach, in DOM order. */
const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]):not([tabindex='-1']), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

type StepId = "project" | "place" | "timing" | "description" | "budget" | "email" | "password" | "info";

type Values = {
  service: string;
  projectName: string;
  place: string;
  timing: string;
  description: string;
  budget: string;
  email: string;
  password: string;
  clientType: "particulier" | "entreprise";
  company: string;
  taxId: string;
  firstName: string;
  lastName: string;
  phone: string;
  wilaya: string;
  consent: boolean;
  website: string;
};

const EMPTY: Values = {
  service: "",
  projectName: "",
  place: "",
  timing: "",
  description: "",
  budget: "",
  email: "",
  password: "",
  clientType: "particulier",
  company: "",
  taxId: "",
  firstName: "",
  lastName: "",
  phone: "",
  wilaya: "",
  consent: false,
  website: "",
};

type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "offline";

/**
 * The steps a visitor actually sees.
 *
 * The account step exists only while client accounts are on (the Supabase
 * variables are set) AND the visitor is not already connected — asking someone
 * who is signed in to create a second account would be nonsense. Without the
 * variables the wizard is three pages (service and place, project details,
 * contact), and it
 * never requires an account: the request goes through either way.
 */
const stepIds = (hasAccount: boolean): StepId[][] =>
  ACCOUNTS_ENABLED && !hasAccount
    ? [["project", "place"], ["timing", "description", "budget"], ["email", "password", "info"]]
    : [["project", "place"], ["timing", "description", "budget"], ["email", "info"]];

/** Title of one page of the wizard (three pages, whatever the account state). */
const pageTitle = (index: number, t: Dictionary["wizard"]) => [t.p1, t.p2, t.p3][index] ?? t.p3;

const budgetLabel = (id: string, t: Dictionary["wizard"]) =>
  id === "moins-30k"
    ? t.budgets.moins30k
    : id === "30k-60k"
      ? t.budgets.k30_60
      : id === "60k-150k"
        ? t.budgets.k60_150
        : id === "plus-150k"
          ? t.budgets.plus150k
          : id === "inconnu"
            ? t.budgets.unknown
            : "";

const digits = (v: string) => (v.match(/\d/g) ?? []).length;

/** Client-side mirror of `validateQuote()` — same limits, same closed lists. */
function validateStep(id: StepId, v: Values, t: Dictionary["wizard"]): Errors {
  const e: Errors = {};
  const projectName = v.projectName.trim();
  const place = v.place.trim();
  const timing = v.timing.trim();
  const description = v.description.trim();
  const email = v.email.trim();
  const firstName = v.firstName.trim();
  const lastName = v.lastName.trim();
  const phone = v.phone.trim();

  if (id === "project") {
    if (!v.service) e.service = t.serviceErr;
    if (projectName.length < 2 || projectName.length > 256) e.projectName = t.projectNameErr;
  }
  if (id === "place" && place.length > 512) e.place = t.placeErr;
  if (id === "timing" && (timing.length < 2 || timing.length > 256)) e.timing = t.timingErr;
  if (id === "description" && (description.length < 15 || description.length > DESC_MAX)) e.description = t.descErr;
  if (id === "budget" && !isBudgetId(v.budget)) e.budget = t.budgetErr;
  if (id === "email") {
    if (!email) e.email = t.emailRequired;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) e.email = t.emailErr;
  }
  /* Phase 9 — the account step is optional: an empty password means "continue
     without an account", which the step says out loud. A password that is
     started but too short is still refused, so nobody creates a weak account
     by accident. */
  if (id === "password" && v.password.length > 0 && v.password.length < MIN_PASSWORD_LENGTH) e.password = t.passwordErr;
  if (id === "info") {
    if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80) {
      e.firstName = t.nameErr;
      e.lastName = t.nameErr;
    }
    if (!/^[+0-9][0-9 ().+/–-]{5,19}$/.test(phone) || digits(phone) < 8 || digits(phone) > 15) e.phone = t.phoneErr;
    if (v.wilaya.trim().length < 2) e.wilaya = t.wilayaErr;
    if (v.clientType === "entreprise" && v.company.trim().length < 2) e.company = t.companyErr;
    if (!v.consent) e.consent = t.consentError;
  }
  return e;
}

export default function ProjectWizard({
  open,
  onClose,
  initialService,
  inline = false,
}: {
  /** Dialog mount: whether the panel is shown. Ignored when `inline`. */
  open: boolean;
  onClose?: () => void;
  /** Canonical French `apiValue`, pre-selected when the visitor came from a service. */
  initialService?: string;
  /** Render the steps inside the page (`/devis`) instead of a dialog. */
  inline?: boolean;
}) {
  const dict = useDict();
  const t = dict.wizard;
  const ct = dict.contact;
  const uid = useId();
  const idOf = (name: string) => `${uid}-wiz-${name}`;

  const services = useMemo(() => publishedServices(dict), [dict]);
  /* Phase 9 — the connected visitor: their e-mail pre-fills the journey, the
     account step disappears, and every request they send is linked to their
     account by the API (from the token, never from a field). */
  const session = useSession();
  const steps = useMemo(() => stepIds(session !== null), [session]);
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  /** Phase 9 — what happened with the account, when it did not go as planned. */
  const [accountNotice, setAccountNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [rateLimited, setRateLimited] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<Element | null>(null);
  /* Three pages; each groups several of the former steps, whose fields and
     validation are unchanged. */
  const page = steps[Math.min(index, steps.length - 1)];
  const validatePage = (v: Values) =>
    page.reduce<Errors>((all, id) => ({ ...all, ...validateStep(id, v, t) }), {});
  const shown = inline || open;

  /* -- draft ---------------------------------------------------------- */
  /** Restore the session draft once per opening; keep the service that the
   *  caller pre-selected, because it is the visitor's current intent. */
  useEffect(() => {
    if (!shown) return;
    let restored: Partial<Values> | null = null;
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (raw) restored = JSON.parse(raw) as Partial<Values>;
    } catch {
      restored = null;
    }
    const service = initialService ?? "";
    /* The account's address wins over the draft: it is the one the request will
       be linked to, and it saves the visitor a field. */
    const knownEmail = session?.user.email ?? "";
    if (restored && Object.keys(restored).length > 0) {
      // A password and the honeypot are never read back from storage.
      const safe: Partial<Values> = { ...restored, password: "", website: "" };
      setValues({ ...EMPTY, ...safe, service: service || safe.service || "", email: knownEmail || safe.email || "" });
      setDraftNote(true);
    } else {
      setValues({ ...EMPTY, service, email: knownEmail });
      setDraftNote(false);
    }
    setIndex(0);
    setErrors({});
    setStatus("idle");
    setReference(null);
    setAccountNotice(null);
    openerRef.current = document.activeElement;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, initialService]);

  /** Save the draft (without the password) while the visitor types. */
  useEffect(() => {
    if (!shown || status === "success") return;
    try {
      const rest: Partial<Values> = { ...values, password: "", website: "" };
      const filled = Object.entries(rest).some(
        ([k, v]) => (k === "consent" || k === "clientType" ? false : String(v ?? "").trim() !== ""),
      );
      if (filled) window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch {
      /* private mode or storage full — the wizard keeps working without a draft */
    }
  }, [values, shown, status]);

  /* -- dialog behaviour ---------------------------------------------- */
  useEffect(() => {
    if (inline || !open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, inline, onClose]);

  /* Focus goes back where it came from on every way out (close button, Échap,
     backdrop, the host itself) — Échap used to close without restoring it, and
     the visitor was left on <body>. If the opener has become unfocusable — the
     CTA inside the mobile menu, whose panel closed (inert) when the wizard
     opened — focus goes to the button that reopens that menu. */
  useEffect(() => {
    if (inline || !open) return;
    return () => {
      const opener = openerRef.current;
      if (!(opener instanceof HTMLElement) || !opener.isConnected) return;
      opener.focus({ preventScroll: true });
      if (document.activeElement !== opener && opener.closest("#mobile-menu")) {
        document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')?.focus({ preventScroll: true });
      }
    };
  }, [open, inline]);

  /** Focus the first control of the panel whenever the step changes. */
  useEffect(() => {
    if (!shown) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        const el = panelRef.current?.querySelector<HTMLElement>(
          "input:not([type='hidden']):not([tabindex='-1']), select, textarea",
        );
        el?.focus({ preventScroll: true });
      },
      reduce ? 0 : 120,
    );
    return () => window.clearTimeout(timer);
  }, [index, shown, status]);

  /* -- actions -------------------------------------------------------- */
  const set = (name: keyof Values) => (ev: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = ev.target as HTMLInputElement;
    const next = target.type === "checkbox" ? target.checked : target.value;
    setValues((v) => ({ ...v, [name]: next }) as Values);
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const goNext = () => {
    const found = validatePage(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setErrors({});
    setIndex((i) => Math.min(i + 1, steps.length - 1));
  };

  const goBack = () => {
    setErrors({});
    setIndex((i) => Math.max(i - 1, 0));
  };

  const jumpTo = useCallback(
    (id: StepId) => {
      const at = steps.findIndex((group) => group.includes(id));
      if (at >= 0) {
        setErrors({});
        setIndex(at);
      }
    },
    [steps],
  );

  /** The maintenance flow asks where the drone is, and what is wrong with it. */
  const isMaintenance = values.service === "Maintenance & diagnostic drone";

  const payload = () => ({
    type: "quote",
    name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
    phone: values.phone.trim(),
    email: values.email.trim() || null,
    company: values.clientType === "entreprise" ? values.company.trim() || null : null,
    wilaya: values.wilaya.trim(),
    service: values.service,
    message: values.description.trim(),
    projectName: values.projectName.trim(),
    location: values.place.trim() || null,
    timing: values.timing.trim(),
    budget: values.budget,
    clientType: values.clientType,
    taxId: values.taxId.trim() || null,
    website: values.website,
  });

  const fallbackMail = () => {
    const lines = [
      `${t.t1} : ${values.projectName.trim()}`,
      `${t.serviceLabel} : ${values.service}`,
      `${isMaintenance ? t.placeMaint : t.place} : ${values.place.trim()}`,
      `${t.t3} : ${values.timing.trim()}`,
      `${t.t5} : ${budgetLabel(values.budget, t)}`,
      `${t.t4} : ${values.description.trim()}`,
      `${ct.form.wilaya} : ${values.wilaya.trim()}`,
      `${t.phone} : ${values.phone.trim()}`,
    ].filter((line) => !line.endsWith(": "));
    return `mailto:${company.email}?subject=${encodeURIComponent(`${t.title} — ${values.projectName.trim()}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
  };

  const whatsappHref = `https://wa.me/${company.phoneHref.replace(/\+/g, "")}?text=${encodeURIComponent(
    ct.whatsappMessage(values.service, values.wilaya.trim()),
  )}`;

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = validatePage(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setRateLimited(false);
    setStatus("submitting");
    setAccountNotice(null);
    try {
      /* Phase 9 — create the account first, when the visitor chose a password,
         so the request that follows is linked to it. A refusal here never costs
         the visitor their request: it is still sent, anonymously, and the reason
         is shown next to the reference. The password goes to Supabase only. */
      if (ACCOUNTS_ENABLED && !session && values.password.length >= MIN_PASSWORD_LENGTH) {
        const created = await signUp(values.email.trim(), values.password);
        if (!created.ok) {
          setAccountNotice(dict.accounts.errors[created.failure] ?? dict.accounts.errors.unknown);
        } else if (created.value === null) {
          setAccountNotice(dict.accounts.signUpSent(values.email.trim()));
        }
      }

      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch(API_ENDPOINT, {
        method: "POST",
        /* The API derives the account from this token; no user id is ever sent
           in the body, so nobody can attach a request to another account. */
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify(payload()),
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { id?: string } | null;
        setReference(data?.id ? data.id.slice(0, 8).toUpperCase() : null);
        setStatus("success");
        try {
          window.sessionStorage.removeItem(DRAFT_KEY);
        } catch {
          /* nothing to clear */
        }
      } else if (res.status === 429) {
        setRateLimited(true);
        setStatus("error");
      } else if (res.status === 404 || res.status === 405 || res.status === 503) {
        // No API on this host, or no durable store behind it: nothing was kept,
        // so the honest answer is the direct-contact fallback.
        setStatus("offline");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("offline");
    }
  };

  /** Tab cycling stays inside the panel while the dialog is open. */
  const trapFocus = (ev: ReactKeyboardEvent<HTMLDivElement>) => {
    if (inline || ev.key !== "Tab") return;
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

  const close = () => onClose?.();


  const serviceOptions = services.map((s) => ({ value: s.apiValue, label: s.title }));
  const total = steps.length;

  /* -- panels --------------------------------------------------------- */
  const stepBody = () => {
    if (status === "success") {
      return (
        <div className="py-4">
          <CheckCircle2 size={26} aria-hidden="true" className="text-signal-700" />
          {reference ? <p className="mt-4 text-[14px] text-ink">{t.successRef(reference)}</p> : null}
          <p className="mt-3 text-[13px] leading-6 text-mute">{ct.form.reassure}</p>
          {accountNotice ? (
            /* The request went through; the account did not. Say both. */
            <p className="mt-4 border-l-2 border-error bg-error/5 px-4 py-3 text-[12.5px] leading-relaxed text-error" role="status">
              {accountNotice}
            </p>
          ) : null}
        </div>
      );
    }

    if (status === "error" || status === "offline") {
      return (
        <div className="py-4">
          <AlertCircle size={26} aria-hidden="true" className="text-error" />
          {status === "error" && rateLimited ? <p role="alert" className="mt-4 text-[14px] font-medium leading-7 text-error">{t.rateLimited}</p> : null}
          <p role="alert" className="mt-4 text-[14px] leading-7 text-ink-soft">{t.errorBody}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a
              href={fallbackMail()}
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
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            <button type="button" onClick={() => setStatus("idle")} className="text-[13px] font-medium text-navy-900 underline underline-offset-4">
              {t.submit}
            </button>
            <button type="button" onClick={goBack} className="text-[13px] text-mute underline underline-offset-4">
              {t.back}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-9">
        {page.map((id) => (
          <div key={id}>{fieldsOf(id)}</div>
        ))}
      </div>
    );
  };

  const fieldsOf = (stepId: StepId) => {
    const err = (name: keyof Values) => errors[name];

    if (stepId === "project") {
      return (
        <div className="space-y-7">
          <SelectField
            id={idOf("service")}
            label={t.serviceLabel}
            required
            value={values.service}
            error={err("service")}
            onChange={set("service")}
            placeholder={t.serviceLabel}
            options={serviceOptions}
          />
          <TextField
            id={idOf("projectName")}
            label={t.t1}
            required
            value={values.projectName}
            error={err("projectName")}
            onChange={set("projectName")}
            placeholder={t.projectNamePh}
            maxLength={256}
            autoComplete="off"
          />
        </div>
      );
    }

    if (stepId === "place") {
      return (
        <TextField
          id={idOf("place")}
          label={isMaintenance ? t.placeMaint : t.place}
          value={values.place}
          error={err("place")}
          onChange={set("place")}
          placeholder={t.placePh}
          maxLength={512}
          autoComplete="street-address"
          hint={t.counter(values.place.trim().length, 512)}
        />
      );
    }

    if (stepId === "timing") {
      return (
        <TextField
          id={idOf("timing")}
          label={t.t3}
          required
          value={values.timing}
          error={err("timing")}
          onChange={set("timing")}
          placeholder={t.timingPh}
          maxLength={256}
          autoComplete="off"
        />
      );
    }

    if (stepId === "description") {
      return (
        <AreaField
          id={idOf("description")}
          label={isMaintenance ? t.descMaint : t.t4}
          required
          value={values.description}
          error={err("description")}
          onChange={set("description")}
          placeholder={t.descPh}
          maxLength={DESC_MAX}
          hint={t.counter(values.description.trim().length, DESC_MAX)}
        />
      );
    }

    if (stepId === "budget") {
      return (
        <fieldset>
          <legend className="mb-3 block text-[13px] font-medium text-navy-900">
            {t.t5} <span className="text-signal-700" aria-hidden="true">*</span>
          </legend>
          <div className="grid gap-2.5">
            {FEATURES.BUDGETS.map((id) => (
              <label
                key={id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-[14px] transition-colors",
                  values.budget === id ? "border-navy-900 bg-white" : "border-line-strong hover:border-navy-900/40",
                )}
              >
                <input
                  type="radio"
                  name={idOf("budget")}
                  value={id}
                  checked={values.budget === id}
                  onChange={set("budget")}
                  className="size-4 accent-navy-900"
                />
                <span className="text-ink">{budgetLabel(id, t)}</span>
              </label>
            ))}
          </div>
          {err("budget") ? <FieldError id={idOf("budget-error")}>{err("budget")}</FieldError> : null}
        </fieldset>
      );
    }

    if (stepId === "email") {
      return (
        <div className="space-y-4">
          <TextField
            id={idOf("email")}
            label={t.t6}
            type="email"
            required
            value={values.email}
            error={err("email")}
            onChange={set("email")}
            placeholder={t.emailPh}
            maxLength={120}
            autoComplete="email"
            inputMode="email"
          />
          {/* Phase 9 — the visitor who already has an account should not create a
              second one at the next step. Shown only while accounts exist. */}
          {ACCOUNTS_ENABLED && !session ? (
            <p className="flex flex-wrap items-center gap-2 border-t border-line pt-4 text-[12.5px] text-mute">
              {dict.accounts.alreadyAccount}
              <Link to={PATHS.login} className="font-semibold text-navy-900 underline underline-offset-4">
                {dict.accounts.connect}
              </Link>
            </p>
          ) : null}
        </div>
      );
    }

    if (stepId === "password") {
      return (
        <div className="space-y-4">
          <p className="text-[13px] leading-6 text-ink-soft">{dict.accounts.wizardAccountBody}</p>
          <TextField
            id={idOf("password")}
            label={t.password}
            type="password"
            value={values.password}
            error={err("password")}
            onChange={set("password")}
            hint={t.passwordHint}
            autoComplete="new-password"
          />
          {/* Optional, and said so: clearing the field and moving on sends the
              request with no account, exactly as before. */}
          <button
            type="button"
            onClick={() => {
              setValues((current) => ({ ...current, password: "" }));
              setErrors({});
            }}
            className="text-[13px] font-medium text-mute underline underline-offset-4 transition-colors hover:text-navy-900"
          >
            {dict.accounts.wizardSkip}
          </button>
        </div>
      );
    }

    // step "info" — identity, coverage, recap and consent.
    const recap = [
      // The stored value is the canonical French apiValue; show the visitor the
      // title in their language (Arabic recap printed French otherwise).
      { label: t.serviceLabel, value: serviceOptions.find((o) => o.value === values.service)?.label ?? values.service, step: "project" as StepId },
      { label: t.t1, value: values.projectName.trim(), step: "project" as StepId },
      { label: isMaintenance ? t.placeMaint : t.place, value: values.place.trim(), step: "place" as StepId },
      { label: t.t3, value: values.timing.trim(), step: "timing" as StepId },
      { label: t.t4, value: values.description.trim(), step: "description" as StepId },
      { label: t.t5, value: budgetLabel(values.budget, t), step: "budget" as StepId },
    ].filter((row) => row.value.length > 0);

    return (
      <div className="space-y-7">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id={idOf("firstName")}
            label={t.firstName}
            required
            value={values.firstName}
            error={err("firstName")}
            onChange={set("firstName")}
            maxLength={80}
            autoComplete="given-name"
          />
          <TextField
            id={idOf("lastName")}
            label={t.lastName}
            required
            value={values.lastName}
            error={err("lastName")}
            onChange={set("lastName")}
            maxLength={80}
            autoComplete="family-name"
          />
        </div>
        <TextField
          id={idOf("phone")}
          label={t.phone}
          type="tel"
          required
          value={values.phone}
          error={err("phone")}
          onChange={set("phone")}
          placeholder={t.phonePh}
          maxLength={32}
          autoComplete="tel"
          inputMode="tel"
        />
        <SelectField
          id={idOf("wilaya")}
          label={ct.form.wilaya}
          required
          value={values.wilaya}
          error={err("wilaya")}
          onChange={set("wilaya")}
          placeholder={ct.form.wilayaPlaceholder}
          options={FEATURES.WILAYAS.map((w) => ({ value: w, label: wilayaName(w, dict.place.city) }))}
        />
        <fieldset>
          <legend className="mb-3 block text-[13px] font-medium text-navy-900">{t.clientType}</legend>
          <div className="flex flex-wrap gap-2.5">
            {(["particulier", "entreprise"] as const).map((kind) => (
              <label
                key={kind}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 border px-4 py-3 text-[14px] transition-colors",
                  values.clientType === kind ? "border-navy-900 bg-white" : "border-line-strong hover:border-navy-900/40",
                )}
              >
                <input type="radio" name={idOf("clientType")} value={kind} checked={values.clientType === kind} onChange={set("clientType")} className="size-4" />
                <span className="text-ink">{kind === "entreprise" ? t.entreprise : t.particulier}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {values.clientType === "entreprise" ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={idOf("company")}
              label={t.company}
              required
              value={values.company}
              error={err("company")}
              onChange={set("company")}
              placeholder={t.companyPh}
              maxLength={120}
              autoComplete="organization"
            />
            <TextField
              id={idOf("taxId")}
              label={t.taxId}
              value={values.taxId}
              onChange={set("taxId")}
              placeholder={t.taxIdPh}
              maxLength={40}
              autoComplete="off"
            />
          </div>
        ) : null}

        {recap.length > 0 ? (
          <div className="border border-line-strong bg-white">
            <p className="border-b border-line px-4 py-3 text-[12px] font-semibold tracking-[0.14em] text-mute uppercase">
              {t.recapTitle}
            </p>
            <dl className="divide-y divide-line">
              {recap.map((row) => (
                /* Below sm the value takes its own full-width line: in a 38 % / flex
                   split an e-mail address broke mid-word at 360 px. */
                <div key={row.label} className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-4 py-3 sm:flex sm:gap-3">
                  <dt className="text-[12.5px] text-mute sm:w-[38%] sm:shrink-0">{row.label}</dt>
                  <dd className="col-span-2 row-start-2 min-w-0 text-[13px] break-words text-ink sm:flex-1">{row.value}</dd>
                  <button
                    type="button"
                    onClick={() => jumpTo(row.step)}
                    className="shrink-0 text-[12px] font-medium text-navy-900 underline underline-offset-4"
                  >
                    {t.recapEdit}
                  </button>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        <div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              id={idOf("consent")}
              type="checkbox"
              checked={values.consent}
              onChange={set("consent")}
              aria-required="true"
              aria-invalid={err("consent") ? true : undefined}
              className="mt-0.5 size-4 shrink-0"
            />
            <span className="text-[13px] leading-6 text-ink-soft">
              {t.consent}{" "}
              <Link to={PATHS.data} onClick={inline ? undefined : close} className="font-medium text-navy-900 underline underline-offset-4">
                {t.consentLink}
              </Link>
            </span>
          </label>
          {err("consent") ? <FieldError id={idOf("consent-error")}>{err("consent")}</FieldError> : null}
        </div>

        {/* Honeypot: same field name the API has always ignored. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={idOf("website")}>{ct.form.honeypot}</label>
          <input id={idOf("website")} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
        </div>
      </div>
    );
  };

  const isLast = index === steps.length - 1;

  const panel = (
    <div
      ref={panelRef}
      onKeyDown={trapFocus}
      className={cn(
        "flex w-full flex-col bg-paper",
        inline
          ? "border border-line-strong"
          : "h-full border border-line-strong shadow-[0_24px_60px_-24px_rgba(14,31,48,0.45)] sm:h-auto sm:max-h-[92dvh]",
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold tracking-[0.16em] text-mute uppercase">
            {status === "success" || status === "error" || status === "offline" ? t.title : t.step(index + 1, total)}
          </p>
          <h2 id={idOf("title")} className="mt-1.5 font-display text-[19px] leading-tight font-semibold text-ink sm:text-[22px]">
            {status === "success"
              ? t.successTitle
              : status === "error" || status === "offline"
                ? t.errorTitle
                : pageTitle(index, t)}
          </h2>
        </div>
        {inline ? null : (
          <button
            type="button"
            onClick={close}
            aria-label={t.close}
            className="-me-1 shrink-0 border border-transparent p-2 text-mute transition-colors hover:border-line-strong hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Step rail — one segment per visible step, no numbering to re-flow when
          the password step is hidden. */}
      {status === "idle" || status === "submitting" ? (
        <div className="flex gap-1 px-5 pt-4 sm:px-7" aria-hidden="true">
          {steps.map((group, i) => (
            <span key={group.join("-")} className={cn("h-0.5 flex-1", i <= index ? "bg-navy-900" : "bg-line-strong")} />
          ))}
        </div>
      ) : null}

      <form
        onSubmit={status === "idle" ? (isLast ? submit : (ev) => { ev.preventDefault(); goNext(); }) : undefined}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {draftNote && status === "idle" ? <p className="mb-5 text-[12px] text-mute">{t.draftNote}</p> : null}
          {stepBody()}
        </div>

        {status === "success" ? (
          inline ? null : (
            <div className="border-t border-line px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={close}
                className="w-full border border-navy-900 bg-navy-900 px-5 py-3.5 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 sm:w-auto"
              >
                {t.successClose}
              </button>
            </div>
          )
        ) : status === "idle" || status === "submitting" ? (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={index === 0 ? close : goBack}
              disabled={status === "submitting"}
              className="inline-flex items-center gap-1.5 px-1 py-2 text-[13px] font-medium text-mute transition-colors hover:text-ink disabled:opacity-50"
            >
              <ChevronLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
              {index === 0 ? t.cancel : t.back}
            </button>
            {isLast ? (
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex items-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
              >
                {status === "submitting" ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {t.submit}
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800"
              >
                {t.next}
                <ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
              </button>
            )}
          </div>
        ) : null}
      </form>
    </div>
  );

  if (inline) return <div className="w-full">{panel}</div>;
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-900/60 sm:hidden" onClick={close} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idOf("title")}
        className="relative flex w-full flex-col sm:max-w-[600px]"
      >
        {panel}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field primitives — the same underline rhythm as `QuoteForm`.        */
/* ------------------------------------------------------------------ */

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-error">
      <AlertCircle size={14} aria-hidden="true" /> {children}
    </p>
  );
}

function Label({ htmlFor, children, required }: { htmlFor: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-medium text-navy-900">
      {children} {required ? <span className="text-signal-700" aria-hidden="true">*</span> : null}
    </label>
  );
}

type ChangeHandler = (ev: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;

function TextField({
  id,
  label,
  error,
  hint,
  required,
  onChange,
  ...rest
}: { id: string; label: string; error?: string; hint?: string; required?: boolean; onChange: ChangeHandler } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange"
>) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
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
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : hint ? <p className="mt-2 text-[11.5px] text-mute">{hint}</p> : null}
    </div>
  );
}

function AreaField({
  id,
  label,
  error,
  hint,
  required,
  onChange,
  ...rest
}: { id: string; label: string; error?: string; hint?: string; required?: boolean; onChange: ChangeHandler } & Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
>) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <textarea
        id={id}
        rows={5}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={onChange}
        {...rest}
        className={cn(
          "w-full resize-y border bg-white px-3.5 py-3 text-[14px] leading-7 text-ink outline-none transition-colors placeholder:text-mute focus:border-navy-900",
          error ? "border-error" : "border-line-strong",
        )}
      />
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : hint ? <p className="mt-2 text-[11.5px] text-mute">{hint}</p> : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  error,
  required,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  value: string;
  onChange: ChangeHandler;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <div className="relative">
        <select
          id={id}
          value={value}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
          className={cn(
            "w-full appearance-none border bg-white px-3.5 py-3 pe-10 text-[14px] text-ink outline-none transition-colors focus:border-navy-900",
            error ? "border-error" : "border-line-strong",
            value ? "" : "text-mute",
          )}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon />
      </div>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

function ChevronDownIcon() {
  return (
    <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-mute" aria-hidden="true">
      <ChevronRight size={16} className="rotate-90 rtl:-rotate-90" />
    </span>
  );
}
