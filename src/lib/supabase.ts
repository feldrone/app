/**
 * Client accounts — Supabase Auth over its REST API (phase 9).
 *
 * Everything here is switched by `ACCOUNTS_ENABLED` (`src/lib/accounts.ts`), i.e.
 * by the two public Vite variables. While they are absent:
 *   · no « Se connecter » appears in the header,
 *   · `/connexion`, `/mon-espace` and the password routes are not published,
 *   · the project wizard hides its account step and works exactly as before,
 *   · `authHeaders()` returns `{}`, so every form posts anonymously.
 * Setting `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on the Vercel project
 * turns all of it on with no code change — that was the promise in the spec.
 *
 * Security notes that shape this file:
 *   · the anon key is public by design; row level security protects the data;
 *   · the `service_role` key is never referenced, here or in the API;
 *   · a password is sent to Supabase only, never to `/api/quote` and never kept
 *     in the draft (the wizard already strips it from local storage);
 *   · the session lives in `localStorage` of this origin, access token included,
 *     and is dropped as soon as Supabase refuses it;
 *   · the API derives the account link from the token itself — nothing here can
 *     claim to be another user, because no user id is ever sent in a body.
 */
import { useSyncExternalStore } from "react";
import { ACCOUNTS_ENABLED, SUPABASE_ANON_KEY, SUPABASE_URL } from "./accounts";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type SessionUser = { id: string; email: string };

export type Session = {
  accessToken: string;
  refreshToken: string;
  /** Epoch milliseconds — Supabase answers `expires_in` in seconds. */
  expiresAt: number;
  user: SessionUser;
};

/** Every failure the interface has to be able to explain, in three languages. */
export type AuthFailure =
  | "not-configured"
  | "invalid-credentials"
  | "email-taken"
  | "weak-password"
  | "email-not-confirmed"
  | "rate-limited"
  | "network"
  | "invalid-session"
  | "unknown";

export type AuthResult<T> = { ok: true; value: T } | { ok: false; failure: AuthFailure };

/** What `GET /api/my-requests` returns for one record (see `publicRecord`). */
export type MyRequest = {
  reference: string;
  createdAt: string;
  status: "new" | "in_review" | "scheduled" | "done" | "archived";
  type: string;
  service?: string;
  prestation?: string;
  training?: string;
  startDate?: string;
  duration?: string;
  wilaya?: string;
  updatedAt?: string;
};

/* ------------------------------------------------------------------ */
/* Session store — one module-level snapshot, many subscribers          */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "feldrone:session";
/** Refresh a little before the deadline so a request is never sent with a dead token. */
const REFRESH_MARGIN_MS = 60_000;

let current: Session | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist(session: Session | null) {
  current = session;
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Private browsing or a full quota: the session still works in memory for
       this visit, and the visitor simply has to connect again next time. */
  }
  emit();
}

function isStoredSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Session>;
  return (
    typeof candidate.accessToken === "string" &&
    typeof candidate.refreshToken === "string" &&
    typeof candidate.expiresAt === "number" &&
    typeof candidate.user?.id === "string" &&
    typeof candidate.user?.email === "string"
  );
}

function restore() {
  if (current !== null || !ACCOUNTS_ENABLED) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (isStoredSession(parsed)) current = parsed;
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    current = null;
  }
}
restore();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Session | null {
  return current;
}

/** The signed-in visitor, or null. Re-renders the header and `/mon-espace`. */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

/** The same session for code that is not in a component (the wizard's submit). */
export const readSession = (): Session | null => current;

/* ------------------------------------------------------------------ */
/* REST calls                                                          */
/* ------------------------------------------------------------------ */

function authUrl(path: string): string {
  return `${SUPABASE_URL}/auth/v1/${path}`;
}

function baseHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
  };
  /* Supabase wants the anon key as the bearer for anonymous calls, and the
     user's access token once there is one. */
  headers.Authorization = `Bearer ${token ?? SUPABASE_ANON_KEY}`;
  return headers;
}

type SupabaseErrorBody = { msg?: string; error?: string; error_description?: string; code?: string };

/**
 * Turn a Supabase answer into one of the failure keys the dictionaries explain.
 * Supabase's wording is not stable enough to show a visitor, and it is English
 * only — so it is mapped, never displayed.
 */
function classify(status: number, body: SupabaseErrorBody): AuthFailure {
  const text = `${body.msg ?? ""} ${body.error ?? ""} ${body.error_description ?? ""}`.toLowerCase();
  if (status === 429) return "rate-limited";
  if (status === 400 || status === 401 || status === 403) {
    if (/invalid login credentials|invalid credentials|email not confirmed/.test(text)) {
      return /email not confirmed/.test(text) ? "email-not-confirmed" : "invalid-credentials";
    }
    if (/password/.test(text) && /short|weak|at least|long enough/.test(text)) return "weak-password";
    if (/already registered|already been registered/.test(text)) return "email-taken";
    if (/token expired|invalid refresh token|jwt expired|session expired/.test(text)) return "invalid-session";
    return "invalid-credentials";
  }
  if (status === 422) return /already registered/.test(text) ? "email-taken" : "weak-password";
  return "unknown";
}

async function call<T>(path: string, init: RequestInit, token?: string): Promise<AuthResult<T>> {
  if (!ACCOUNTS_ENABLED) return { ok: false, failure: "not-configured" };
  let response: Response;
  try {
    response = await fetch(authUrl(path), { ...init, headers: { ...baseHeaders(token), ...(init.headers ?? {}) } });
  } catch {
    return { ok: false, failure: "network" };
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) return { ok: false, failure: classify(response.status, (body ?? {}) as SupabaseErrorBody) };
  return { ok: true, value: body as T };
}

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user?: { id: string; email?: string };
};

function toSession(data: TokenResponse, emailFallback?: string): Session | null {
  const id = typeof data.user?.id === "string" ? data.user.id : "";
  if (!id || !data.access_token) return null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? "",
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
    user: { id, email: data.user?.email ?? emailFallback ?? "" },
  };
}

/** Create the account (wizard step 7 and the connection page's sign-up link). */
export async function signUp(email: string, password: string): Promise<AuthResult<Session | null>> {
  const result = await call<TokenResponse>("signup", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });
  if (!result.ok) return result;
  /* Supabase answers with a session when e-mail confirmation is off, and with
     only a user object when it is on — both are successes, and the interface
     says which one happened. */
  const session = toSession(result.value, email.trim());
  if (session) persist(session);
  return { ok: true, value: session };
}

/** Connect with an e-mail and a password. */
export async function signIn(email: string, password: string): Promise<AuthResult<Session>> {
  const result = await call<TokenResponse>("token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });
  if (!result.ok) return result;
  const session = toSession(result.value, email.trim());
  if (!session) return { ok: false, failure: "unknown" };
  persist(session);
  return { ok: true, value: session };
}

/**
 * Ask Supabase to e-mail a reset link.
 *
 * `redirectTo` is the absolute URL of `/nouveau-mot-de-passe`: without it the
 * link lands on the project's Site URL (the home page), where nothing reads
 * the recovery fragment, so the visitor could never set a new password.
 * Supabase honours it only if it is listed in Authentication → URL
 * Configuration → Redirect URLs (see docs/A_REMPLIR.md).
 */
export async function recoverPassword(email: string, redirectTo?: string): Promise<AuthResult<true>> {
  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : "";
  const result = await call<unknown>(`recover${query}`, {
    method: "POST",
    body: JSON.stringify({ email: email.trim() }),
  });
  if (!result.ok) return result;
  return { ok: true, value: true };
}

/**
 * Set a new password for the connected visitor (the reset page).
 *
 * `PUT /auth/v1/user` answers with the updated user, not with fresh tokens, so
 * the session is renewed through the refresh token afterwards. If that renewal
 * fails the visitor stays connected with the token they have: the password is
 * changed either way, and losing the session over it would be a worse answer.
 */
export async function updatePassword(password: string): Promise<AuthResult<true>> {
  const token = await getSession();
  const session = current;
  if (!token || !session) return { ok: false, failure: "invalid-session" };

  const result = await call<unknown>("user", { method: "PUT", body: JSON.stringify({ password }) }, token);
  if (!result.ok) return result;

  await refresh(session);
  return { ok: true, value: true };
}

/** Exchange the refresh token for a fresh access token. */
async function refresh(session: Session): Promise<Session | null> {
  if (!session.refreshToken) return null;
  const result = await call<TokenResponse>("token?grant_type=refresh_token", {
    method: "POST",
    body: JSON.stringify({ refresh_token: session.refreshToken }),
  });
  if (!result.ok) {
    /* A refused refresh means the session is over: drop it rather than keep
       sending a token Supabase has already rejected. */
    persist(null);
    return null;
  }
  const next = toSession(result.value, session.user.email);
  if (!next) return null;
  persist(next);
  return next;
}

/**
 * The session to authenticate a request with, refreshing it when it is close to
 * expiry. Returns null when nobody is connected — every call site must work in
 * that case, because the assistants never require an account.
 */
export async function getSession(): Promise<string | null> {
  if (!ACCOUNTS_ENABLED) return null;
  const session = current;
  if (!session) return null;
  if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session.accessToken;
  const next = await refresh(session);
  return next?.accessToken ?? null;
}

/** Disconnect: tell Supabase, then forget the session locally. */
export async function signOut(): Promise<void> {
  const token = current?.accessToken;
  if (token) {
    /* Best effort — a refusal here must not keep the visitor connected. */
    await call<unknown>("logout", { method: "POST" }, token).catch(() => null);
  }
  persist(null);
}

/**
 * The headers every request to this site's API carries. Empty when accounts are
 * off or nobody is connected, so the forms work unchanged in both cases.
 */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getSession();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ------------------------------------------------------------------ */
/* `GET /api/my-requests`                                              */
/* ------------------------------------------------------------------ */

export type MyRequestsResult =
  | { ok: true; count: number; requests: MyRequest[] }
  | { ok: false; failure: AuthFailure };

/**
 * The connected visitor's own requests. The API verifies the token with Supabase
 * and filters on the user id that token carries; this client only reads what it
 * is given, and never sends an id of its own.
 */
export async function fetchMyRequests(): Promise<MyRequestsResult> {
  const token = await getSession();
  if (!token) return { ok: false, failure: "invalid-session" };

  let response: Response;
  try {
    response = await fetch("/api/my-requests", { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    return { ok: false, failure: "network" };
  }

  if (response.status === 401) {
    persist(null);
    return { ok: false, failure: "invalid-session" };
  }
  if (response.status === 429) return { ok: false, failure: "rate-limited" };
  if (response.status === 503) return { ok: false, failure: "network" };
  if (!response.ok) return { ok: false, failure: "unknown" };

  const body = (await response.json()) as { ok?: boolean; count?: number; requests?: MyRequest[] };
  if (!body.ok || !Array.isArray(body.requests)) return { ok: false, failure: "unknown" };
  return { ok: true, count: body.count ?? body.requests.length, requests: body.requests };
}

/**
 * Adopt the session Supabase hands back on a recovery link.
 *
 * Two flows exist, and the site must work with whichever the project uses:
 *   · implicit — the link carries `#access_token=…&refresh_token=…`
 *   · PKCE     — the link carries `#code=…`, exchanged for tokens here
 * The token is never trusted on sight: it is checked against
 * `GET /auth/v1/user`, which is what tells us who the visitor is.
 */
export async function adoptRecoveryHash(hash: string): Promise<AuthResult<true>> {
  if (!ACCOUNTS_ENABLED || !hash) return { ok: false, failure: "invalid-session" };
  const params = new URLSearchParams(hash.replace(/^#/, ""));

  const code = params.get("code");
  if (code) {
    const result = await call<TokenResponse>("token?grant_type=pkce", {
      method: "POST",
      body: JSON.stringify({ auth_code: code }),
    });
    if (!result.ok) return result;
    const session = toSession(result.value);
    if (!session) return { ok: false, failure: "invalid-session" };
    persist(session);
    return { ok: true, value: true };
  }

  const accessToken = params.get("access_token") ?? "";
  const refreshToken = params.get("refresh_token") ?? "";
  if (!accessToken) return { ok: false, failure: "invalid-session" };

  const who = await call<{ id?: string; email?: string }>("user", { method: "GET" }, accessToken);
  if (!who.ok) return who;
  const id = typeof who.value.id === "string" ? who.value.id : "";
  if (!id) return { ok: false, failure: "invalid-session" };

  persist({
    accessToken,
    refreshToken,
    expiresAt: Date.now() + 3600_000,
    user: { id, email: who.value.email ?? "" },
  });
  return { ok: true, value: true };
}

/** Minimum password length the interface enforces, as the spec states it. */
export const MIN_PASSWORD_LENGTH = 8;
