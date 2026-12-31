import { useState } from "react";
import { Check, FileText, Loader2, Send } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link } from "../router";
import { PATHS, legalPath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { API_ENDPOINT } from "../components/ProjectWizard";
import { authHeaders } from "../lib/supabase";
import { LEGAL_DOCUMENTS, isDocumentPublished } from "../data/legal/documents";
import NotFoundPage from "./NotFoundPage";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

type Values = { firstName: string; lastName: string; phone: string; email: string; reference: string; message: string; consent: boolean };
const EMPTY: Values = { firstName: "", lastName: "", phone: "", email: "", reference: "", message: "", consent: false };
type Errors = Partial<Record<keyof Values, string>>;

/**
 * A legal document — CGU, CGV, the rental conditions, the withdrawal form
 * (phase 10).
 *
 * **No clause here is written by the site.** The page renders the text the owner
 * supplied, paragraph by paragraph, or links the PDF the owner supplied, and
 * nothing else: no summary, no interpretation, no "last updated" date that was
 * not given. While `text` and `pdf` are both null the document is not published
 * at all — `matchRoute` sends its address to `/`, so this view is unreachable and
 * the fallback below is only a safety net.
 *
 * The withdrawal document also carries the form the spec asks for: it posts to
 * `POST /api/quote` as `type: "withdrawal"` with the reference of the request
 * being withdrawn, which is the one thing the register needs to act on it.
 */
export default function LegalDocumentPage({ id }: { id: string }) {
  const dict = useDict();
  const legal = dict.legal;
  const r = dict.routes.legal;
  const c = dict.routes.common;
  const w = dict.wizard;
  const wd = legal.withdrawal;

  const document = LEGAL_DOCUMENTS.find((entry) => entry.id === id) ?? null;
  const copy = document ? legal.documents[document.id] : undefined;
  const published = document ? isDocumentPublished(document) : false;

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [reference, setReference] = useState<string | null>(null);

  usePageMeta({
    title: copy?.title ?? r.meta.title,
    description: r.meta.description,
    path: document ? legalPath(document.slug) : PATHS.home,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        ...(copy ? [{ name: copy.title }] : []),
      ]),
    ],
  });

  if (!document || !copy || !published) return <NotFoundPage path={legalPath(id)} />;

  /* The owner's text, split on blank lines: a paragraph is what they wrote, in
     the order they wrote it. */
  const paragraphs = (document.text ?? "").split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);

  const set =
    (key: keyof Values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
      setValues((current) => ({ ...current, [key]: next }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    };

  function validate(): boolean {
    const next: Errors = {};
    if (values.reference.trim().length < 4) next.reference = wd.errors.reference;
    if (`${values.firstName.trim()} ${values.lastName.trim()}`.trim().length < 2) next.firstName = w.nameErr;
    if (!/^\+?[0-9 ().-]{6,}$/.test(values.phone.trim())) next.phone = w.phoneErr;
    if (values.email.trim() && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(values.email.trim())) next.email = w.emailErr;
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
          type: "withdrawal",
          reference: values.reference.trim(),
          message: values.message.trim(),
          name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          clientType: "particulier",
        }),
      });
      if (response.status === 429) {
        setStatus("idle");
        setErrors({ consent: wd.errors.rateLimited });
        return;
      }
      const data = (await response.json()) as { ok?: boolean; id?: string };
      if (!response.ok || !data.ok || !data.id) throw new Error("request failed");
      setReference(data.id.slice(0, 8).toUpperCase());
      setStatus("sent");
    } catch {
      setStatus("idle");
      setErrors({ consent: wd.errors.send });
    }
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={copy.title} lede={copy.lede} crumbs={[{ label: copy.title }]}>
        {/* The version date is shown only when the owner supplied one. */}
        {document.updatedAt ? <p className="mt-6 text-[12.5px] text-mute">{legal.updatedLabel(document.updatedAt)}</p> : null}
      </PageHeader>

      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[760px] px-6 lg:px-12">
          {paragraphs.length ? (
            paragraphs.map((paragraph, index) => (
              <p key={index} className="mb-6 text-[15px] leading-[1.85] text-ink">
                {paragraph}
              </p>
            ))
          ) : (
            /* Text not supplied but a PDF is: the file is the document. */
            <p className="text-[14px] leading-relaxed text-ink-soft">{legal.notSupplied}</p>
          )}

          {document.pdf ? (
            <a
              href={document.pdf}
              className="mt-6 inline-flex min-h-11 items-center gap-2 border border-line-strong px-5 py-3 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper active:translate-y-px"
              target="_blank"
              rel="noreferrer"
            >
              <FileText size={15} aria-hidden="true" />
              {legal.pdfLabel}
            </a>
          ) : null}

          {/* The withdrawal form, on the withdrawal document only. */}
          {document.id === "withdrawal" ? (
            <div className="mt-12 border-t border-line pt-10">
              <h2 className="font-display text-[1.3rem] leading-snug font-medium tracking-tight text-navy-900">{wd.title}</h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{wd.lede}</p>

              {status === "sent" ? (
                <div className="mt-7 border border-line bg-paper/60 p-6" role="status">
                  <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    <Check size={17} className="text-success" aria-hidden="true" />
                    {wd.sentTitle}
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{wd.sentBody}</p>
                  {reference ? <p className="mt-4 text-[12.5px] text-ink">{wd.sentReference(reference)}</p> : null}
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="mt-7 space-y-5">
                  <label className="block" htmlFor="wd-reference">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">
                      {wd.referenceLabel}
                      <span className="text-signal-600"> *</span>
                    </span>
                    <input
                      id="wd-reference"
                      className={`${inputClass} font-mono`}
                      value={values.reference}
                      onChange={set("reference")}
                      placeholder={wd.referencePlaceholder}
                      maxLength={64}
                    />
                  </label>
                  {errors.reference ? <p className="text-[12.5px] text-error" role="alert">{errors.reference}</p> : null}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block" htmlFor="wd-first">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {w.firstName}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <input id="wd-first" className={inputClass} value={values.firstName} onChange={set("firstName")} autoComplete="given-name" />
                    </label>
                    <label className="block" htmlFor="wd-last">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {w.lastName}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <input id="wd-last" className={inputClass} value={values.lastName} onChange={set("lastName")} autoComplete="family-name" />
                    </label>
                  </div>
                  {errors.firstName ? <p className="text-[12.5px] text-error" role="alert">{errors.firstName}</p> : null}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block" htmlFor="wd-phone">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">
                        {w.phone}
                        <span className="text-signal-600"> *</span>
                      </span>
                      <input id="wd-phone" type="tel" className={inputClass} value={values.phone} onChange={set("phone")} placeholder={w.phonePh} autoComplete="tel" />
                    </label>
                    <label className="block" htmlFor="wd-email">
                      <span className="block text-[12px] font-medium tracking-wide text-ink">{dict.accounts.emailLabel}</span>
                      <input id="wd-email" type="email" className={inputClass} value={values.email} onChange={set("email")} placeholder={w.emailPh} autoComplete="email" />
                    </label>
                  </div>
                  {errors.phone ? <p className="text-[12.5px] text-error" role="alert">{errors.phone}</p> : null}
                  {errors.email ? <p className="text-[12.5px] text-error" role="alert">{errors.email}</p> : null}

                  <label className="block" htmlFor="wd-message">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">{wd.messageLabel}</span>
                    <textarea id="wd-message" rows={3} className={`${inputClass} resize-y`} value={values.message} onChange={set("message")} maxLength={3000} />
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 pt-1" htmlFor="wd-consent">
                    <input
                      id="wd-consent"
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
                    {status === "sending" ? wd.submitting : wd.submit}
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
