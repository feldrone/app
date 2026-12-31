/**
 * Supabase Auth over its REST API — phase 9 of `docs/SPEC_FINAL.md`.
 *
 * Client accounts are answered "oui" in section 0, and the spec activates them
 * when the keys exist. Two variables, both public by design:
 *
 *   · front end — `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (`src/lib/accounts.ts`)
 *   · API      — `SUPABASE_URL`, `SUPABASE_ANON_KEY` (this module)
 *
 * **`SUPABASE_SERVICE_ROLE_KEY` is never read here, and must never be set on the
 * Vercel project.** The role key bypasses row level security; nothing this API
 * does needs it — it verifies a visitor's own access token and stores the user id
 * that token carries. Its presence is logged as a configuration mistake rather
 * than used.
 *
 * Verification is a single call to `GET {SUPABASE_URL}/auth/v1/user` with the
 * visitor's access token: Supabase answers 200 with the user object for a live
 * token and 401/403 for anything else. This module trusts nothing it cannot ask
 * about — no local JWT decoding, no signature check of our own, no fallback that
 * accepts a token because it "looks right".
 */

/** Strip the trailing slashes so the endpoint is always well formed. */
const trimUrl = (value) => String(value ?? "").trim().replace(/\/+$/, "");

let serviceRoleWarned = false;

/**
 * The Supabase configuration this API works with.
 * @returns {{ url: string, anonKey: string }}
 */
export function supabaseConfig(env = process.env) {
  /* The role key is refused, not used: warn once so the mistake is visible in
     the deployment logs instead of sitting silently in the environment. */
  if (!serviceRoleWarned && String(env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() !== "") {
    serviceRoleWarned = true;
    console.warn(
      "[supabase-auth] CONFIG: SUPABASE_SERVICE_ROLE_KEY is set but never used by this API — " +
        "remove it from the environment (it bypasses row level security).",
    );
  }
  return {
    url: trimUrl(env.SUPABASE_URL),
    anonKey: String(env.SUPABASE_ANON_KEY ?? "").trim(),
  };
}

/** True only when both API-side variables are present and non-empty. */
export function accountsConfigured(env = process.env) {
  const { url, anonKey } = supabaseConfig(env);
  return url.length > 0 && anonKey.length > 0;
}

/**
 * The Bearer token of a request — and nothing else. A token in the query string
 * is not authentication (the same rule the admin register applies), because it
 * ends up in logs, browser history and referrers.
 * @returns {string} the token, or "" when absent
 */
export function bearerFrom(req) {
  const header = typeof req?.headers?.authorization === "string" ? req.headers.authorization : "";
  return /^Bearer\s+(\S+)$/i.test(header) ? header.replace(/^Bearer\s+/i, "").trim() : "";
}

/**
 * Ask Supabase who owns this access token.
 *
 * @param {string} token  the visitor's access token
 * @param {object} env
 * @param {typeof fetch} [fetchImpl]  injectable for tests (simulated Supabase)
 * @returns {Promise<{ ok: true, userId: string, email: string|null } | { ok: false, reason: string }>}
 */
export async function verifySupabaseToken(token, env = process.env, fetchImpl = fetch) {
  const { url, anonKey } = supabaseConfig(env);
  if (!url || !anonKey) return { ok: false, reason: "not-configured" };
  if (!token) return { ok: false, reason: "no-token" };

  let response;
  try {
    response = await fetchImpl(`${url}/auth/v1/user`, {
      method: "GET",
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    });
  } catch (err) {
    /* Supabase unreachable is not an invalid token: say so, and let the caller
       decide (intake keeps the request, `/api/my-requests` answers 503). */
    return { ok: false, reason: `unreachable:${err?.message ?? "network"}` };
  }

  if (response.status === 401 || response.status === 403) return { ok: false, reason: "invalid-token" };
  if (!response.ok) return { ok: false, reason: `supabase-${response.status}` };

  let user;
  try {
    user = await response.json();
  } catch {
    return { ok: false, reason: "unreadable-response" };
  }

  /* The id is the only thing taken from the token — never from the request
     body, so a visitor cannot claim someone else's requests. */
  const userId = typeof user?.id === "string" ? user.id.trim() : "";
  if (!userId) return { ok: false, reason: "no-user-id" };
  const email = typeof user?.email === "string" && user.email.trim() ? user.email.trim().toLowerCase() : null;
  return { ok: true, userId, email };
}

/**
 * A network failure while verifying is not the visitor's fault, and an invalid
 * token is. Callers use this to answer 503 (try again later) rather than 401
 * (connect again), so nobody is logged out by a Supabase outage.
 */
export const isTransientFailure = (result) =>
  !result.ok && (result.reason.startsWith("unreachable:") || result.reason.startsWith("supabase-"));
