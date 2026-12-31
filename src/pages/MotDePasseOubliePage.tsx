import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link, routeHref } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { recoverPassword, type AuthFailure } from "../lib/supabase";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

/**
 * `/mot-de-passe-oublie` — ask Supabase to e-mail a reset link (phase 9).
 *
 * The answer is deliberately the same whether or not the address has an account:
 * Supabase does not tell a stranger which e-mails are registered, and neither
 * does this page. The new password itself is set on `/nouveau-mot-de-passe`,
 * which is where the link lands.
 */
export default function MotDePasseOubliePage() {
  const dict = useDict();
  const a = dict.accounts;
  const r = dict.routes.forgot;
  const c = dict.routes.common;

  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.forgot,
    noindex: true,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setFailure(null);

    const result = await recoverPassword(email, `${window.location.origin}${routeHref(PATHS.reset)}`);
    setBusy(false);

    if (!result.ok) {
      setFailure(result.failure);
      return;
    }
    setSentTo(email.trim());
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[640px] px-6 lg:px-12">
          <div className="border border-line bg-white p-7 lg:p-9">
            <p className="flex items-center gap-2 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
              <Mail size={17} className="text-signal-600" aria-hidden="true" />
              {a.forgotTitle}
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{a.forgotBody}</p>

            {sentTo ? (
              <p className="mt-6 border-l-2 border-success bg-success/5 px-4 py-3 text-[13px] leading-relaxed text-ink" role="status">
                {a.forgotSent(sentTo)}
              </p>
            ) : (
              <form onSubmit={submit} noValidate className="mt-6 space-y-4">
                <label className="block" htmlFor="forgot-email">
                  <span className="block text-[12px] font-medium tracking-wide text-ink">
                    {a.emailLabel}
                    <span className="text-signal-600"> *</span>
                  </span>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    className={inputClass}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    maxLength={120}
                  />
                </label>

                {failure ? (
                  <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                    {a.errors[failure] ?? a.errors.unknown}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={busy || email.trim().length < 3}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
                  {a.forgotSubmit}
                </button>
              </form>
            )}

            <Link
              to={PATHS.login}
              className="mt-6 inline-flex min-h-11 items-center border-t border-line pt-5 text-[13px] font-semibold text-navy-900 underline-offset-4 hover:underline"
            >
              {a.alreadyAccount} {a.connect}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
