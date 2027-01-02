import { useEffect, useState } from "react";
import { ArrowRight, Loader2, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link, useRouter } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { MIN_PASSWORD_LENGTH, signIn, signUp, useSession, type AuthFailure } from "../lib/supabase";

const inputClass =
  "mt-2 w-full min-h-11 border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-signal-500 focus:ring-2 focus:ring-signal-500/15";

/**
 * `/connexion` — the client account door (phase 9).
 *
 * One page, two modes: connect, or create the account. Both talk to Supabase
 * directly over its REST API with the public anon key; a password is never sent
 * to `/api/quote` and never stored in the draft.
 *
 * The page is published only while the Supabase variables exist. Without them
 * `matchRoute` answers with `/` and the address is replaced, so a visitor never
 * lands on a door that cannot open — and every assistant keeps working with no
 * account at all, which is what the spec requires.
 */
export default function ConnexionPage() {
  const dict = useDict();
  const a = dict.accounts;
  const r = dict.routes.login;
  const c = dict.routes.common;
  const { navigate } = useRouter();
  const session = useSession();

  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.login,
    // An account door is not a page to index.
    noindex: true,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  /* Already connected: the space is where this visitor was going. */
  useEffect(() => {
    if (session) navigate(PATHS.account, { replace: true });
  }, [session, navigate]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setFailure(null);
    setNotice(null);

    const result = mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);

    if (!result.ok) {
      setFailure(result.failure);
      return;
    }
    if (mode === "up" && result.value === null) {
      /* The account exists but Supabase wants the address confirmed first: say
         so plainly instead of pretending the visitor is connected. */
      setNotice(a.signUpSent(email.trim()));
      setMode("in");
      setPassword("");
      return;
    }
    navigate(PATHS.account);
  }

  const passwordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="border border-line bg-white p-7 lg:p-9">
                {/* The two modes, as one control: the visitor always sees the other door. */}
                <div className="flex flex-wrap gap-2" role="tablist" aria-label={r.title}>
                  {(["in", "up"] as const).map((entry) => {
                    const active = mode === entry;
                    const Icon = entry === "in" ? LogIn : UserPlus;
                    return (
                      <button
                        key={entry}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setMode(entry);
                          setFailure(null);
                          setNotice(null);
                        }}
                        className={`inline-flex min-h-11 items-center gap-2 border px-5 py-2.5 text-[13px] font-medium transition-colors ${
                          active ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-navy-300"
                        }`}
                      >
                        <Icon size={15} aria-hidden="true" />
                        {entry === "in" ? a.connect : a.createAccount}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={submit} noValidate className="mt-7 space-y-4">
                  <label className="block" htmlFor="login-email">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">
                      {a.emailLabel}
                      <span className="text-signal-600"> *</span>
                    </span>
                    <input
                      id="login-email"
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

                  <label className="block" htmlFor="login-password">
                    <span className="block text-[12px] font-medium tracking-wide text-ink">
                      {a.passwordLabel}
                      <span className="text-signal-600"> *</span>
                    </span>
                    <input
                      id="login-password"
                      type="password"
                      required
                      className={inputClass}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete={mode === "in" ? "current-password" : "new-password"}
                      minLength={MIN_PASSWORD_LENGTH}
                      aria-describedby="login-password-hint"
                    />
                    <span id="login-password-hint" className="mt-1.5 block text-[12px] text-mute">
                      {a.passwordHint}
                    </span>
                  </label>

                  {passwordTooShort ? (
                    <p className="text-[12.5px] text-error" role="alert">
                      {a.errors["weak-password"]}
                    </p>
                  ) : null}

                  {failure ? (
                    <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                      {a.errors[failure] ?? a.errors.unknown}
                    </p>
                  ) : null}

                  {notice ? (
                    <p className="border-l-2 border-success bg-success/5 px-4 py-3 text-[13px] leading-relaxed text-ink" role="status">
                      {notice}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={busy || email.trim().length < 3 || passwordTooShort || password.length === 0}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
                    {mode === "in" ? a.connect : a.createAccount}
                    {!busy ? <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" /> : null}
                  </button>

                  {mode === "in" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <Link to={PATHS.forgot} className="inline-flex min-h-11 items-center text-[13px] font-semibold text-navy-900 underline-offset-4 hover:underline">
                        {a.forgot}
                      </Link>
                      {/* The wizard creates the account too, at step 7 — say so. */}
                      <span className="text-[12.5px] text-mute">{a.noAccount}</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setMode("in");
                          setFailure(null);
                        }}
                        className="inline-flex min-h-11 items-center text-[13px] font-semibold text-navy-900 underline-offset-4 hover:underline"
                      >
                        {a.alreadyAccount}
                      </button>
                    </div>
                  )}
                </form>
              </div>

              {!ACCOUNTS_ENABLED ? (
                /* Unreachable in a published build (the route answers with `/`),
                   but the page never shows a form that cannot work. */
                <p className="mt-4 text-[12.5px] text-mute">{a.errors["not-configured"]}</p>
              ) : null}
            </div>

            <aside className="lg:col-span-5 lg:col-start-8">
              <div className="border border-line bg-white p-7">
                <p className="flex items-center gap-2 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                  <ShieldCheck size={17} className="text-signal-600" aria-hidden="true" />
                  {a.whatFor}
                </p>
                <ul className="mt-5 space-y-3" role="list">
                  {a.whatForItems.map((item) => (
                    <li key={item} className="flex gap-3 text-[13px] leading-relaxed text-ink-soft">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-line pt-5 text-[12.5px] leading-relaxed text-mute">{a.wizardAccountBody}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
