/**
 * Client accounts — section 0 of `docs/SPEC_FINAL.md` answers COMPTES_CLIENTS
 * "oui", and the spec activates the feature when the Supabase keys exist.
 *
 * The front end cannot read the server's environment, so the two public Vite
 * variables are the switch: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
 * While they are absent the account step of the project wizard (password) and
 * `/mon-espace` stay invisible — built, not shown. Setting both variables in
 * the Vercel project is the one-line activation the owner was promised, and it
 * needs no code change.
 *
 * Nothing here is a secret: the anon key is public by design and Supabase row
 * level security is what protects the data (see `docs/BACKEND.md`).
 */
/* `import.meta.env` only exists inside Vite. The route table is also read by
   node scripts (sitemap probe, page sync), so the environment is picked up
   defensively: outside a Vite build there are no variables, therefore no
   accounts — which is the honest answer rather than a crash. */
const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

const url = String(viteEnv.VITE_SUPABASE_URL ?? "").trim();
const anonKey = String(viteEnv.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** True only when both Supabase variables are present and non-empty. */
export const ACCOUNTS_ENABLED = url.length > 0 && anonKey.length > 0;

export const SUPABASE_URL = url;
export const SUPABASE_ANON_KEY = anonKey;
