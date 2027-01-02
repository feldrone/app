import { useCallback, useEffect, useState } from "react";
import { FileText, Loader2, LogOut, Package, RefreshCw } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { fetchMyRequests, signOut, useSession, type AuthFailure, type MyRequest } from "../lib/supabase";

/**
 * `/mon-espace` — what a client can see of their own file (phase 9).
 *
 * Everything on this page comes from `GET /api/my-requests`, which verifies the
 * access token with Supabase and filters on the user id that token carries: the
 * browser never states who it is, so one client cannot read another's requests.
 * What is shown is deliberately narrow — reference, date, type, status, and the
 * subject of a rental — because a private space is not a place to re-expose the
 * phone number and address the visitor typed five minutes ago.
 *
 * The status and type labels are the register's own (`routes.admin`), so one
 * status has one wording everywhere on the site: Nouvelle, En traitement,
 * Planifiée, Terminée, Archivée.
 */
export default function MonEspacePage() {
  const dict = useDict();
  const a = dict.accounts;
  const r = dict.routes.account;
  const c = dict.routes.common;
  const session = useSession();

  /* The register's own labels, widened so a string key can index them. */
  const typeLabels = dict.routes.admin.types as Record<string, string>;
  const statusLabels = dict.routes.admin.statuses as Record<string, string>;

  const [requests, setRequests] = useState<MyRequest[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AuthFailure | null>(null);

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.account,
    // Private by nature: never indexed, never in the sitemap.
    noindex: true,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  const load = useCallback(async () => {
    if (!session) return;
    setBusy(true);
    setFailure(null);
    const result = await fetchMyRequests();
    setBusy(false);
    if (result.ok) setRequests(result.requests);
    else setFailure(result.failure);
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const rows = requests ?? [];
  /* "Mes locations" is the same register filtered on the rental type: one
     source of truth, no second store, nothing invented. */
  const rentals = rows.filter((row) => row.type === "rental");
  const others = rows.filter((row) => row.type !== "rental");

  function formatDate(iso: string) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat(dict.locale.tag, { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function Row({ row }: { row: MyRequest }) {
    return (
      <tr className="border-b border-line last:border-0">
        <th scope="row" className="py-3.5 pr-4 text-left font-mono text-[12.5px] font-semibold text-navy-900 rtl:text-right">
          {row.reference}
        </th>
        <td className="py-3.5 pr-4 text-[12.5px] whitespace-nowrap text-ink-soft">{formatDate(row.createdAt)}</td>
        <td className="py-3.5 pr-4 text-[12.5px] text-ink">
          {typeLabels[row.type] ?? row.type}
          {row.prestation ? <span className="block text-[12px] text-mute">{row.prestation}</span> : null}
          {row.training ? <span className="block text-[12px] text-mute">{row.training}</span> : null}
        </td>
        <td className="py-3.5 text-[12.5px]">
          <span className="inline-flex items-center border border-line bg-paper px-2.5 py-1 font-medium text-ink">
            {statusLabels[row.status] ?? row.status}
          </span>
        </td>
      </tr>
    );
  }

  function Table({ items, caption }: { items: MyRequest[]; caption: string }) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left rtl:text-right">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line-strong">
              <th scope="col" className="py-3 pr-4 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                {a.columns.reference}
              </th>
              <th scope="col" className="py-3 pr-4 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                {a.columns.date}
              </th>
              <th scope="col" className="py-3 pr-4 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                {a.columns.type}
              </th>
              <th scope="col" className="py-3 text-left text-[12px] font-medium tracking-wide text-mute rtl:text-right">
                {a.columns.status}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <Row key={row.reference} row={row} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]}>
        {/* Who is connected, and the way out — always together. */}
        {session ? (
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <p className="text-[13px] text-ink-soft">{a.signedInAs(session.user.email)}</p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-4 py-2.5 text-[12.5px] font-medium text-ink transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
            >
              <LogOut size={14} aria-hidden="true" />
              {a.signOut}
            </button>
          </div>
        ) : null}
      </PageHeader>

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          {!session ? (
            /* Not connected: the reason and the door, nothing else. */
            <div className="max-w-xl border border-line bg-white p-7">
              <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                {failure ? (a.errors[failure] ?? a.errors.unknown) : a.errors["invalid-session"]}
              </p>
              <Link
                to={PATHS.login}
                className="mt-6 inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
              >
                {a.connect}
              </Link>
            </div>
          ) : (
            <div className="space-y-10">
              {failure ? (
                <div className="max-w-xl border border-line bg-white p-7">
                  <p className="border-l-2 border-error bg-error/5 px-4 py-3 text-[13px] leading-relaxed text-error" role="alert">
                    {a.errors[failure] ?? a.errors.unknown}
                  </p>
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900"
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    {a.retry}
                  </button>
                </div>
              ) : null}

              {/* Mes demandes */}
              <Reveal>
                <section aria-labelledby="requests-heading" className="border border-line bg-white p-7 lg:p-9">
                  <h2 id="requests-heading" className="flex items-center gap-2.5 font-display text-[1.25rem] font-medium tracking-tight text-navy-900">
                    <FileText size={17} className="text-signal-600" aria-hidden="true" />
                    {a.requestsTitle}
                  </h2>

                  {busy && requests === null ? (
                    <p className="mt-5 flex items-center gap-2 text-[13px] text-mute" role="status">
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      {a.loading}
                    </p>
                  ) : null}

                  {!busy && others.length === 0 && rentals.length === 0 && !failure ? (
                    <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-ink-soft">{a.requestsEmpty}</p>
                  ) : null}

                  {others.length ? <div className="mt-6">{<Table items={others} caption={a.requestsTitle} />}</div> : null}

                  {busy && requests !== null ? (
                    <p className="mt-4 flex items-center gap-2 text-[12.5px] text-mute" role="status">
                      <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                      {a.loading}
                    </p>
                  ) : null}
                </section>
              </Reveal>

              {/* Mes locations — the same records, the rental type only */}
              <Reveal>
                <section aria-labelledby="rentals-heading" className="border border-line bg-white p-7 lg:p-9">
                  <h2 id="rentals-heading" className="flex items-center gap-2.5 font-display text-[1.25rem] font-medium tracking-tight text-navy-900">
                    <Package size={17} className="text-signal-600" aria-hidden="true" />
                    {a.rentalsTitle}
                  </h2>

                  {rentals.length ? (
                    <div className="mt-6">
                      <Table items={rentals} caption={a.rentalsTitle} />
                    </div>
                  ) : (
                    !busy && <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-ink-soft">{a.rentalsEmpty}</p>
                  )}
                </section>
              </Reveal>

              {/* Back to the request path — the space is a follow-up, not a dead end. */}
              <div className="flex flex-wrap gap-3">
                <Link
                  to={PATHS.devis}
                  className="inline-flex min-h-11 items-center gap-2 bg-navy-900 px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                >
                  {c.quoteCta}
                </Link>
                <Link
                  to={PATHS.support}
                  className="inline-flex min-h-11 items-center border border-line-strong px-6 py-3 text-[13px] font-medium text-ink transition-colors hover:border-navy-900 hover:bg-white active:translate-y-px"
                >
                  {dict.support.title}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
