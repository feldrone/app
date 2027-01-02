import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { AlertCircle, Download, Loader2, Lock, RefreshCw, X } from "lucide-react";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { cn } from "../utils/cn";

/**
 * `/admin` — the private request register (phase 2).
 *
 * Deliberately unreachable by navigation: no link, no menu entry, no sitemap
 * line, and `noindex` in the head. The only way in is the address plus the
 * `ADMIN_TOKEN` of the Vercel project, kept in this tab's session storage and
 * sent as a Bearer header to `/api/quote-requests` — never in a query string,
 * never in local storage, never to any other origin.
 *
 * What the page does with the existing endpoints, without adding any:
 *   GET   /api/quote-requests?limit&type&status  — the list and the filters;
 *   PATCH /api/quote-requests { id, status }     — the workflow status.
 * Search is local (the register is small and already in memory), and the CSV
 * export is built in the browser from the rows on screen. Every cell that
 * starts with `=`, `+`, `-`, `@`, a tab or a carriage return is prefixed with
 * an apostrophe, so opening the file in a spreadsheet cannot run a formula.
 *
 * The three failure states stay distinct and honest: 401 (token refused), 429
 * (too many attempts), 503 (the store is not answering) — and a 503 shows
 * nothing rather than an empty register, because "empty" and "unreachable" are
 * not the same statement.
 */

const API = "/api/quote-requests";
const TOKEN_KEY = "fel-drone:admin-token";
const PAGE_LIMIT = 200;

const TYPES = ["quote", "callback", "support", "rental", "purchase", "training", "pilot", "job", "notify", "withdrawal"] as const;
const STATUSES = ["new", "in_review", "scheduled", "done", "archived"] as const;

/** Columns of the CSV export, in a stable order (raw field keys on purpose:
 *  the file is a data artefact, and a header that never changes language keeps
 *  the owner's saved spreadsheet filters working). */
const CSV_COLUMNS = [
  "id", "createdAt", "updatedAt", "type", "status", "name", "phone", "email", "company", "wilaya",
  "service", "projectName", "prestation", "location", "timing", "budget", "clientType", "taxId",
  "slot", "startDate", "duration", "training", "headcount", "trainingMode", "trainingStart",
  "reference", "message",
] as const;

type RequestRecord = {
  id: string;
  createdAt: string;
  updatedAt?: string;
  type?: string;
  status: string;
  name?: string;
  phone?: string;
  email?: string | null;
  company?: string | null;
  wilaya?: string;
  service?: string;
  message?: string;
  [key: string]: unknown;
};

type Failure = "unauthorized" | "rateLimited" | "unavailable" | "network" | null;
type Phase = "locked" | "loading" | "ready" | "failed";

/** Spreadsheet-safe cell: neutralised leading formula character, quoted. */
function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function AdminPage() {
  const dict = useDict();
  const t = dict.routes.admin;
  usePageMeta({ title: t.meta.title, description: t.meta.description, path: PATHS.admin, noindex: true });

  const [token, setToken] = useState("");
  /* What the visitor is typing. Kept apart from `token`, which drives the load
     effect: sharing one state sent a request (and spent the failure budget)
     on every keystroke, and the form vanished after the first character. */
  const [draft, setDraft] = useState("");
  const [phase, setPhase] = useState<Phase>("locked");
  const [failure, setFailure] = useState<Failure>(null);
  const [rows, setRows] = useState<RequestRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<RequestRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const detailRef = useRef<HTMLDivElement | null>(null);

  /* Restore the token for this tab only; the load effect below reacts to it. */
  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(TOKEN_KEY);
      if (stored) setToken(stored);
    } catch {
      /* session storage unavailable — the visitor types the token each time */
    }
  }, []);

  const load = useCallback(
    async (authToken: string, type: string, status: string) => {
      if (!authToken) {
        setPhase("locked");
        return;
      }
      setPhase("loading");
      setFailure(null);
      try {
        const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });
        if (type) params.set("type", type);
        if (status) params.set("status", status);
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 15000);
        const res = await fetch(`${API}?${params.toString()}`, {
          headers: { Authorization: `Bearer ${authToken}` },
          signal: controller.signal,
        });
        window.clearTimeout(timer);

        if (res.ok) {
          const data = (await res.json().catch(() => null)) as { requests?: RequestRecord[] } | null;
          setRows(Array.isArray(data?.requests) ? (data!.requests as RequestRecord[]) : []);
          setPhase("ready");
          return;
        }
        setRows([]);
        setPhase("failed");
        setFailure(res.status === 401 || res.status === 403 ? "unauthorized" : res.status === 429 ? "rateLimited" : res.status === 503 ? "unavailable" : "network");
      } catch {
        setRows([]);
        setPhase("failed");
        setFailure("network");
      }
    },
    [],
  );

  /* One effect drives every read: the restored token, a typed token, a filter
     change and the "try again" button all end up here. */
  useEffect(() => {
    if (!token) return;
    void load(token, typeFilter, statusFilter);
  }, [token, typeFilter, statusFilter, reloadKey, load]);

  const connect = (ev: FormEvent) => {
    ev.preventDefault();
    const value = draft.trim();
    if (!value) return;
    try {
      window.sessionStorage.setItem(TOKEN_KEY, value);
    } catch {
      /* the token then lives only in this component's state */
    }
    setToken(value);
    setDraft("");
  };

  const disconnect = () => {
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* nothing to remove */
    }
    setToken("");
    setRows([]);
    setDetail(null);
    setPhase("locked");
    setFailure(null);
  };

  const typeLabel = (value?: string) => {
    const key = (value ?? "quote") as (typeof TYPES)[number];
    return TYPES.includes(key) ? t.types[key] : key;
  };
  const statusLabel = (value?: string) => {
    const key = (value ?? "new") as (typeof STATUSES)[number];
    return STATUSES.includes(key) ? t.statuses[key] : key;
  };

  const lang = typeof document !== "undefined" ? document.documentElement.lang || "fr" : "fr";
  const formatDate = (iso?: string) => {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" }).format(date);
  };

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      [row.id, row.name, row.phone, row.email, row.company, row.wilaya, row.service, row.message, row.projectName]
        .filter((v): v is string => typeof v === "string")
        .some((v) => v.toLowerCase().includes(needle)),
    );
  }, [rows, search]);

  const exportCsv = () => {
    const header = CSV_COLUMNS.join(",");
    const lines = shown.map((row) => CSV_COLUMNS.map((column) => csvCell(row[column])).join(","));
    // BOM so a spreadsheet reads the UTF-8 (Arabic) cells correctly.
    const blob = new Blob(["\uFEFF" + [header, ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `fel-drone-demandes-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const changeStatus = async (row: RequestRecord, status: string) => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(API, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: row.id, status }),
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { request?: RequestRecord } | null;
        const updated = data?.request ?? { ...row, status };
        setRows((list) => list.map((item) => (item.id === row.id ? updated : item)));
        setDetail(updated);
        setNotice(t.statusSaved);
      } else {
        setNotice(res.status === 503 ? t.unavailable : t.statusError);
      }
    } catch {
      setNotice(t.networkError);
    } finally {
      setSaving(false);
    }
  };

  /* Escape closes the detail panel. */
  useEffect(() => {
    if (!detail) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setDetail(null);
    };
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => detailRef.current?.querySelector<HTMLElement>("button, select")?.focus({ preventScroll: true }), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [detail]);

  const detailRows = useMemo(() => {
    if (!detail) return [];
    return Object.entries(detail)
      .filter(([, value]) => value !== null && value !== undefined && value !== "")
      .map(([key, value]) => ({
        key,
        label: (t.fields as Record<string, string>)[key] ?? key,
        value:
          key === "type"
            ? typeLabel(String(value))
            : key === "status"
              ? statusLabel(String(value))
              : key === "budget"
                ? budgetLabel(String(value), dict)
                : key === "slot"
                  ? value === "matin"
                    ? dict.wizard.callback.matin
                    : dict.wizard.callback.apresMidi
                  : key === "createdAt" || key === "updatedAt"
                    ? formatDate(String(value))
                    : String(value),
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail, dict]);

  /* ---------------------------------------------------------------- */

  if (phase === "locked") {
    return (
      <Shell title={t.title} lede={t.lede}>
        <form onSubmit={connect} className="border border-line-strong bg-white p-6 sm:p-8">
          <p className="flex items-center gap-2 text-[13px] font-medium text-navy-900">
            <Lock size={15} aria-hidden="true" /> {t.tokenLabel}
          </p>
          <label htmlFor="admin-token" className="mt-5 block text-[13px] font-medium text-navy-900">
            {t.tokenLabel}
          </label>
          <input
            id="admin-token"
            type="password"
            value={draft}
            autoComplete="off"
            spellCheck={false}
            placeholder={t.tokenPlaceholder}
            onChange={(ev: ChangeEvent<HTMLInputElement>) => setDraft(ev.target.value)}
            className="mt-2 w-full border border-line-strong bg-paper px-3.5 py-3 font-mono text-[13px] text-ink outline-none transition-colors focus:border-navy-900"
          />
          <p className="mt-3 text-[12px] leading-relaxed text-mute">{t.tokenHint}</p>
          <button
            type="submit"
            disabled={draft.trim().length === 0}
            className="mt-6 inline-flex items-center gap-2 border border-navy-900 bg-navy-900 px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-50"
          >
            {t.connect}
          </button>
        </form>
      </Shell>
    );
  }

  return (
    <Shell title={t.title} lede={t.lede}>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900"
        >
          <RefreshCw size={14} aria-hidden="true" /> {t.retry}
        </button>
        <button
          type="button"
          onClick={disconnect}
          className="inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900"
        >
          {t.disconnect}
        </button>
        {phase === "ready" ? (
          <button
            type="button"
            onClick={exportCsv}
            disabled={shown.length === 0}
            className="inline-flex items-center gap-2 border border-navy-900 bg-navy-900 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-50"
          >
            <Download size={14} aria-hidden="true" /> {t.exportCsv}
          </button>
        ) : null}
      </div>

      {phase === "loading" ? (
        <p className="mt-8 flex items-center gap-2 text-[14px] text-ink-soft">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" /> {t.loading}
        </p>
      ) : null}

      {phase === "failed" ? (
        <div className="mt-8 border border-error/40 bg-white p-6" role="alert">
          <p className="flex items-start gap-2 text-[14px] leading-7 text-ink">
            <AlertCircle size={18} aria-hidden="true" className="mt-1 shrink-0 text-error" />
            {failure === "unauthorized"
              ? t.unauthorized
              : failure === "rateLimited"
                ? t.rateLimited
                : failure === "unavailable"
                  ? t.unavailable
                  : t.networkError}
          </p>
          {failure === "unauthorized" ? (
            <button
              type="button"
              onClick={disconnect}
              className="mt-4 text-[13px] font-medium text-navy-900 underline underline-offset-4"
            >
              {t.disconnect}
            </button>
          ) : null}
        </div>
      ) : null}

      {phase === "ready" ? (
        <>
          <div className="mt-8 grid gap-4 border border-line-strong bg-white p-5 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <div>
              <label htmlFor="admin-search" className="mb-2 block text-[12.5px] font-medium text-navy-900">
                {t.searchLabel}
              </label>
              <input
                id="admin-search"
                type="search"
                value={search}
                onChange={(ev: ChangeEvent<HTMLInputElement>) => setSearch(ev.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full border border-line-strong bg-paper px-3.5 py-2.5 text-[13.5px] text-ink outline-none transition-colors focus:border-navy-900"
              />
            </div>
            <div>
              <label htmlFor="admin-type" className="mb-2 block text-[12.5px] font-medium text-navy-900">
                {t.filterType}
              </label>
              <select
                id="admin-type"
                value={typeFilter}
                onChange={(ev: ChangeEvent<HTMLSelectElement>) => setTypeFilter(ev.target.value)}
                className="w-full border border-line-strong bg-paper px-3 py-2.5 text-[13.5px] text-ink outline-none focus:border-navy-900 sm:w-auto"
              >
                <option value="">{t.allTypes}</option>
                {TYPES.map((value) => (
                  <option key={value} value={value}>
                    {t.types[value]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-status" className="mb-2 block text-[12.5px] font-medium text-navy-900">
                {t.filterStatus}
              </label>
              <select
                id="admin-status"
                value={statusFilter}
                onChange={(ev: ChangeEvent<HTMLSelectElement>) => setStatusFilter(ev.target.value)}
                className="w-full border border-line-strong bg-paper px-3 py-2.5 text-[13.5px] text-ink outline-none focus:border-navy-900 sm:w-auto"
              >
                <option value="">{t.allStatuses}</option>
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {t.statuses[value]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="mt-6 text-[13px] text-mute">{t.count(shown.length)}</p>
          <p className="mt-1 text-[12px] leading-relaxed text-mute">{t.exportNote}</p>

          {shown.length === 0 ? (
            <p className="mt-6 border border-line bg-white px-5 py-8 text-center text-[14px] text-ink-soft">{t.empty}</p>
          ) : (
            <ul className="mt-6 space-y-3" role="list">
              {shown.map((row) => (
                <li key={row.id}>
                  <div className="border border-line-strong bg-white p-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="font-mono text-[12px] text-mute">{row.id.slice(0, 8).toUpperCase()}</span>
                      <span className="border border-line px-2 py-0.5 text-[11.5px] text-ink-soft">{typeLabel(row.type)}</span>
                      <span
                        className={cn(
                          "border px-2 py-0.5 text-[11.5px]",
                          row.status === "new" ? "border-signal-700/40 text-signal-700" : "border-line text-mute",
                        )}
                      >
                        {statusLabel(row.status)}
                      </span>
                      <span className="ms-auto text-[12px] text-mute">{formatDate(row.createdAt)}</span>
                    </div>
                    <p className="mt-3 text-[14px] font-medium text-ink">
                      {row.name} <span className="font-normal text-ink-soft" dir="ltr">{row.phone}</span>
                    </p>
                    <p className="mt-1.5 text-[13px] text-ink-soft">
                      {[row.service, row.wilaya, row.projectName].filter(Boolean).join(" · ")}
                    </p>
                    {row.message ? <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-mute">{row.message}</p> : null}
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setDetail(row);
                      }}
                      className="mt-4 text-[13px] font-medium text-navy-900 underline underline-offset-4"
                    >
                      {t.open}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}

      {detail ? (
        <div className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6">
          <div className="absolute inset-0 bg-navy-900/60 sm:hidden" onClick={() => setDetail(null)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-detail-title"
            ref={detailRef}
            className="relative flex w-full flex-col overflow-y-auto border border-line-strong bg-paper shadow-[0_24px_60px_-24px_rgba(14,31,48,0.45)] sm:h-auto sm:max-h-[92dvh] sm:max-w-[620px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <h2 id="admin-detail-title" className="font-display text-[19px] leading-tight font-semibold text-ink">
                {t.detailTitle}
              </h2>
              <button
                type="button"
                onClick={() => setDetail(null)}
                aria-label={t.close}
                className="-me-1 shrink-0 border border-transparent p-2 text-mute transition-colors hover:border-line-strong hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <dl className="divide-y divide-line px-5">
              {detailRows.map((row) => (
                <div key={row.key} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[12.5px] text-mute">{row.label}</dt>
                  <dd className="text-[13.5px] leading-6 break-words whitespace-pre-line text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="border-t border-line px-5 py-5">
              <label htmlFor="admin-detail-status" className="mb-2 block text-[12.5px] font-medium text-navy-900">
                {t.statusLabel}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  id="admin-detail-status"
                  value={STATUSES.includes(detail.status as (typeof STATUSES)[number]) ? detail.status : "new"}
                  disabled={saving}
                  onChange={(ev: ChangeEvent<HTMLSelectElement>) => void changeStatus(detail, ev.target.value)}
                  className="border border-line-strong bg-white px-3 py-2.5 text-[13.5px] text-ink outline-none focus:border-navy-900 disabled:opacity-60"
                >
                  {STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {t.statuses[value]}
                    </option>
                  ))}
                </select>
                {saving ? <Loader2 size={16} className="animate-spin text-mute" aria-hidden="true" /> : null}
              </div>
              {notice ? (
                <p role="status" className="mt-3 text-[12.5px] text-ink-soft">
                  {notice}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

/** The register's own masthead: no breadcrumb, because nothing links here. */
function Shell({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line pt-[calc(var(--header-h)+3rem)] pb-10 lg:pt-[calc(var(--header-h)+4.5rem)]">
        <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-12">
          <h1 className="font-display text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[2.6rem]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{lede}</p>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1400px] px-6 py-10 lg:px-12 lg:py-14">{children}</div>
    </>
  );
}

/** Budget ids are stored as ids; the labels live in the wizard dictionary. */
function budgetLabel(id: string, dict: ReturnType<typeof useDict>): string {
  const b = dict.wizard.budgets;
  return id === "moins-30k"
    ? b.moins30k
    : id === "30k-60k"
      ? b.k30_60
      : id === "60k-150k"
        ? b.k60_150
        : id === "plus-150k"
          ? b.plus150k
          : id === "inconnu"
            ? b.unknown
            : id;
}
