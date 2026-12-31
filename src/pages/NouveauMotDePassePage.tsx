import { useEffect, useState } from "react";
import { Check, KeyRound, Loader2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link, useRouter } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { MIN_PASSWORD_LENGTH, adoptRecoveryHash, updatePassword, useSession, type AuthFailure } from "../lib/supabase";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

/**
 * `/nouveau-mot-de-passe` — where a recovery link lands (phase 9).
 *
 * Supabase puts its tokens in the URL fragment, so the fragment is read once,
 * exchanged or verified with Supabase, and turned into a session; the hash is
 * then removed from the address, because a token in a shareable URL is a token
 * that leaks. Without a session — nobody connected, no fragment, or a token
 * Supabase refuses — the page offers the way back in and nothing else: it never
 * lets a visitor set a password for an account they cannot prove they hold.
 */
export default function NouveauMotDePassePage() {
  const dict = useDict();
  const a = dict.accounts;
  const r = dict.routes.reset;
  const c = dict.routes.common;
  const { navigate } = useRouter();
  const session = useSession();

  const [adopting, setAdopting] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const [done, setDone] = useState(false);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.reset,
    noindex: true,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  /* Read the recovery fragment once, then clean the address. */
  useEffect(() => {
    let cancelled = false;
    async function adopt() {
      const hash = window.location.hash;
      if (!hash || hash.length < 2) {
        setAdopting(false);
        return;
      }
      const result = await adoptRecoveryHash(hash);
      if (cancelled) return;
      if (!result.ok) setFailure(result.failure);
      /* Drop the fragment: the token has done its job. */
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setAdopting(false);
    }
    void adopt();
    return () => {
      cancelled = true;
    };
  }, []);

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = password.length >= MIN_PASSWORD_LENGTH && confirm === password && !busy && !adopting;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setFailure(null);

    const result = await updatePassword(password);
    setBusy(false);

    if (!result.ok) {
      setFailure(result.failure);
      return;
    }
    setPassword("");
    setConfirm("");
    setDone(true);
  }

  const usable = !adopting && (session !== null || done);

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[640px] px-6 lg:px-12">
          <div className="border border-line bg-white p-7 lg:p-9">
            <p className="flex items-center gap-2 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
              <KeyRound size={17} className="text-signal-600" aria-hidden="true" />
              {a.resetTitle}
            </p>

            {adopting ? (
              <p className="mt-5 flex items-center gap-2 text-[13px] text-mute" role="status">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                {a.loading}
              </p>
            ) : null}

            {!adopting && done ? (
              <div className="mt-5">
                <p className="flex items-center gap-2 border-l-2 border-success bg-success/5 px-4 py-3 text-[13px] leading-relaxed text-ink" role="status">
                  <Check size={15} className="text-success" aria-hidden="true" />
                  {a.resetDone}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(PATHS.account)}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                >
                  {a.mySpace}
                </button>
              </div>
            ) : null}

            {!adopting && !done && !session ? (
              /* No session to change a password with: the way back in, and the
                 honest reason — never a form that would silently do nothing. */
              <div className="mt-5">
                <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                  {failure ? (a.errors[failure] ?? a.errors.unknown) : a.errors["invalid-session"]}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={PATHS.forgot}
                    className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                  >
                    {a.forgotTitle}
                  </Link>
                  <Link
                    to={PATHS.login}
                    className="inline-flex min-h-11 items-center border border-line-strong px-6 py-3 text-[13px] font-medium text-ink transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
                  >
                    {a.connect}
                  </Link>
                </div>
              </div>
            ) : null}

            {usable && !done ? (
              <>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{a.resetBody}</p>
                <form onSubmit={submit} noValidate className="mt-6 space-y-4">
                  <label className="block" htmlFor="reset-password">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">
                      {a.newPasswordLabel}
                      <span className="text-signal-600"> *</span>
                    </span>
                    <input
                      id="reset-password"
                      type="password"
                      required
                      className={inputClass}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="new-password"
                      minLength={MIN_PASSWORD_LENGTH}
                      aria-describedby="reset-password-hint"
                    />
                    <span id="reset-password-hint" className="mt-1.5 block text-[12px] text-mute">
                      {a.passwordHint}
                    </span>
                  </label>

                  <label className="block" htmlFor="reset-confirm">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">
                      {a.confirmPasswordLabel}
                      <span className="text-signal-600"> *</span>
                    </span>
                    <input
                      id="reset-confirm"
                      type="password"
                      required
                      className={inputClass}
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                      autoComplete="new-password"
                      minLength={MIN_PASSWORD_LENGTH}
                      aria-invalid={mismatch || undefined}
                    />
                  </label>

                  {tooShort ? (
                    <p className="text-[12.5px] text-error" role="alert">
                      {a.errors["weak-password"]}
                    </p>
                  ) : null}
                  {mismatch && !tooShort ? (
                    <p className="text-[12.5px] text-error" role="alert">
                      {a.passwordMismatch}
                    </p>
                  ) : null}
                  {failure ? (
                    <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                      {a.errors[failure] ?? a.errors.unknown}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={!ready}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
                    {a.resetSubmit}
                  </button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
