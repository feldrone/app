import { ArrowRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { publishedStorageEntries } from "../data/legal/cookies";

/**
 * `/donnees-personnelles` — the factual privacy page.
 *
 * Everything stated here is verifiable from the repository: the fields the
 * intake API accepts (`lib/quote-core.mjs`), the providers the backend really
 * talks to (Vercel, Upstash, Resend, Supabase when keyed), how to ask for a
 * record to be deleted, and the law named by the owner — loi n° 18-07, as
 * amended by loi n° 25-11.
 *
 * Phase 10 — the "what your browser keeps" section is no longer a hand-written
 * list. It is read from `publishedStorageEntries()` in `src/data/legal/cookies`,
 * the same source `/cookies` renders, so the two pages cannot drift apart: a key
 * that stops being written disappears from both, and the account session appears
 * in both only while the Supabase variables exist. No tracker is declared, so no
 * consent banner is shown anywhere on the site.
 */
export default function DataPage() {
  const dict = useDict();
  const t = dict.routes.data;
  const ck = dict.legal.cookies;
  const c = dict.routes.common;
  const entries = publishedStorageEntries(ACCOUNTS_ENABLED);
  const scopes = ck.scopes as Record<string, string>;
  const purposes = ck.storage as Record<string, string>;

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.data,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.title },
      ]),
    ],
  });

  const blocks: { title: string; items?: string[]; body?: string }[] = [
    { title: t.collectedTitle, items: t.collected },
    { title: t.purposeTitle, body: t.purpose },
    { title: t.providersTitle, items: t.providers },
    { title: t.deletionTitle, body: t.deletion },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} crumbs={[{ label: t.title }]} />
      <div className="mx-auto w-full max-w-3xl px-5 pb-20 sm:px-8">
        {blocks.map((b) => (
          <section key={b.title} className="border-t border-line py-8 first:border-t-0">
            <h2 className="font-display text-lg font-semibold text-ink">{b.title}</h2>
            {b.body ? <p className="mt-3 text-[15px] leading-7 text-ink/80">{b.body}</p> : null}
            {b.items ? (
              <ul className="mt-3 space-y-2">
                {b.items.map((it) => (
                  <li key={it} className="border-s-2 border-line ps-4 text-[15px] leading-7 text-ink/80">
                    {it}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {/* What the browser keeps — read from the inventory, not written here. */}
        <section className="border-t border-line py-8">
          <h2 className="font-display text-lg font-semibold text-ink">{t.storageTitle}</h2>
          <ul className="mt-3 space-y-3">
            {entries.map((entry) => (
              <li key={entry.key} className="border-s-2 border-line ps-4">
                <p className="font-mono text-[13px] font-semibold break-all text-ink">{entry.key}</p>
                <p className="mt-1 text-[14.5px] leading-7 text-ink/80">
                  {purposes[entry.id]} <span className="text-[13px] text-mute">— {scopes[entry.scope]}</span>
                </p>
              </li>
            ))}
            <li className="border-s-2 border-line ps-4 text-[15px] leading-7 text-ink/80">
              {ck.noCookie} {ck.noTracker}
            </li>
          </ul>
          <Link
            to={PATHS.cookies}
            className="mt-5 inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13.5px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
          >
            {ck.title}
            <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </section>

        <section className="border-t border-line py-8">
          <h2 className="font-display text-lg font-semibold text-ink">{t.lawTitle}</h2>
          <p className="mt-3 text-[15px] leading-7 text-ink/80">{t.law}</p>
        </section>
      </div>
    </>
  );
}
