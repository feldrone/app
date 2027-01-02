import { Cookie, EyeOff, Info, Server } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { ACCOUNTS_ENABLED } from "../lib/accounts";
import { THIRD_PARTIES, USES_COOKIES, USES_TRACKERS, publishedStorageEntries } from "../data/legal/cookies";

/**
 * `/cookies` — what the browser really keeps (phase 10).
 *
 * An inventory, not a policy: every row names a key that a file in `src/` writes,
 * with the file that writes it, so the page can be checked against the code
 * instead of believed. The two facts that decide whether a banner is needed are
 * stated as data (`USES_COOKIES`, `USES_TRACKERS`) — both false — so no consent
 * banner is rendered anywhere on the site, and none appears here either.
 *
 * The account session row is shown only while the Supabase variables exist: with
 * no accounts there is no such key, and listing it would describe a site that is
 * not the one being served.
 */
export default function CookiesPage() {
  const dict = useDict();
  const ck = dict.legal.cookies;
  const r = dict.routes.cookies;
  const c = dict.routes.common;
  const entries = publishedStorageEntries(ACCOUNTS_ENABLED);
  const scopes = ck.scopes as Record<string, string>;
  const purposes = ck.storage as Record<string, string>;
  const thirdParties = ck.thirdParties as Record<string, string>;

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.cookies,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          {/* The two facts first: no cookie, no tracker — and therefore no banner. */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Reveal className="border border-line bg-white p-7">
              <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                <Cookie size={17} className="text-signal-600" aria-hidden="true" />
                {ck.noCookie}
              </p>
            </Reveal>
            <Reveal className="border border-line bg-white p-7" delay={60}>
              <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                <EyeOff size={17} className="text-signal-600" aria-hidden="true" />
                {ck.noTracker}
              </p>
            </Reveal>
          </div>

          {/* The inventory */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              <h2 className="font-display text-[1.4rem] leading-tight font-medium tracking-tight text-navy-900">{ck.storageTitle}</h2>
              <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-ink-soft">{ck.lede}</p>

              <div className="mt-7 overflow-x-auto border border-line bg-white">
                <table className="w-full min-w-[620px] border-collapse text-left rtl:text-right">
                  <caption className="sr-only">{ck.storageTitle}</caption>
                  <thead>
                    <tr className="border-b border-line-strong">
                      <th scope="col" className="px-5 py-3.5 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                        {ck.columns.key}
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                        {ck.columns.scope}
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                        {ck.columns.purpose}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.key} className="border-b border-line last:border-0 align-top">
                        <th scope="row" className="px-5 py-4 text-left font-mono text-[12px] font-semibold break-all text-navy-900 rtl:text-right">
                          {entry.key}
                        </th>
                        <td className="px-5 py-4 text-[12.5px] whitespace-nowrap text-ink-soft">{scopes[entry.scope]}</td>
                        <td className="px-5 py-4 text-[12.5px] leading-relaxed text-ink-soft">{purposes[entry.id]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 text-[12px] text-mute">
                {/* The source files are named so the inventory can be verified. */}
                {entries.map((entry) => entry.source).join(" · ")}
              </p>
            </div>

            <aside className="lg:col-span-4">
              <Reveal>
                <div className="border border-line bg-white p-7">
                  <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-medium tracking-tight text-navy-900">
                    <Server size={16} className="text-signal-600" aria-hidden="true" />
                    {ck.thirdPartyTitle}
                  </p>
                  <ul className="mt-5 space-y-4" role="list">
                    {THIRD_PARTIES.map((party) => (
                      <li key={party.id}>
                        <p className="font-mono text-[12px] font-semibold break-all text-navy-900">{party.host}</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{thirdParties[party.id]}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-line pt-6">
                    <p className="flex items-center gap-2 text-[12px] font-medium text-mute">
                      <Info size={13} aria-hidden="true" />
                      {ck.howToTitle}
                    </p>
                    <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">{ck.howTo}</p>
                    <Link
                      to={PATHS.data}
                      className="mt-5 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                    >
                      {dict.footer.legalLinks.data}
                    </Link>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>

          {/* No banner anywhere: the fact is stated once, plainly. */}
          {!USES_COOKIES && !USES_TRACKERS ? (
            <p className="mt-10 max-w-3xl border-l-2 border-signal-500 pl-5 text-[13px] leading-relaxed text-ink-soft">
              {ck.noCookie} {ck.noTracker}
            </p>
          ) : null}
        </div>
      </section>
    </>
  );
}
