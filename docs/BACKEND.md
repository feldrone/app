# FEL DRONE — Request API (backend)

Backend for every public form of the site (project wizard, call-back dialog,
contact, support, rental, shop, pilots, jobs, notify-me, withdrawal) and for the
private register at `/admin`. Vercel-native serverless functions, zero npm
dependencies, one shared core module (`lib/quote-core.mjs`) that also runs
locally.

## Endpoints

| Method | Route                | Public | Purpose                                        |
| ------ | -------------------- | ------ | ---------------------------------------------- |
| POST   | `/api/quote`         | ✅     | Submit a request — one of ten `type` values (below) |
| GET    | `/api/quote-requests`| 🔒     | List requests (`?status=new&limit=100`)         |
| PATCH  | `/api/quote-requests`| 🔒     | Update one request: `{ id, status }`            |
| GET    | `/api/my-requests`   | 👤     | The signed-in client's own requests (phase 9)   |

Admin routes require `Authorization: Bearer $ADMIN_TOKEN` — **Bearer-only**:
query-string tokens (e.g. `?token=`) are not an authentication method. The
surface stays closed (401) unless the token is at least 32 characters and
not a known default; comparisons are timing-safe. Repeated authentication
failures from one IP are budgeted (10 per 15 minutes → 429, cleared on
success). That token is the **only** secret the API ever needs for private
reads — it is designed so a future private dashboard (Next.js, Retool,
anything) is just a client of these two routes.

## Client accounts (phase 9)

`GET /api/my-requests` is guarded by the visitor's own **Supabase access
token** — not by `ADMIN_TOKEN`. The token is verified by asking Supabase
(`GET {SUPABASE_URL}/auth/v1/user` with `apikey` + `Authorization`), and the
answer is filtered on the user id Supabase returns:

```
client → GET /api/my-requests  (Authorization: Bearer <access token>)
           ├─ SUPABASE_URL / SUPABASE_ANON_KEY missing → 503 (accounts off)
           ├─ no Bearer token, or ?token= in the query → 401
           ├─ Supabase refuses the token              → 401 (budgeted: 10 / 15 min → 429)
           ├─ Supabase unreachable or 5xx             → 503 (nobody is logged out by an outage)
           └─ verified → 200 { ok, count, requests[] }  — only records whose
                         stored userId equals the token's user id
```

`count` is the number of records returned, as on the admin surface. Each record
is reduced to what a client needs — `reference` (the same eight characters the
register shows), `createdAt`, `type`, `status`, plus `service` / `prestation` /
`training` / `startDate` / `duration` / `wilaya` when present. Name, phone,
e-mail and company are **not** echoed back.

**`POST /api/quote` with a valid token stores `userId`.** The value is derived
from the token only: a `userId` in the request body is never read
(`validateQuote` drops unknown fields), so a visitor cannot attach a request to
someone else's account. An invalid token never costs the visitor their request —
it is stored without an account link and the reason is logged:

| Log line | Meaning |
| -------- | ------- |
| `warn: intake: Authorization token not accepted (<reason>) — request stored without an account link` | the token was refused; the request is safe |
| `warn: intake: Authorization header ignored — Supabase is not configured on this API` | the site sent a token but the API has no keys |
| `warn: [supabase-auth] CONFIG: SUPABASE_SERVICE_ROLE_KEY is set but never used …` | remove that variable; it bypasses RLS and is never read |

Variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (API) and `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY` (site). The anon key is public by design; row level
security is what protects the data. **`SUPABASE_SERVICE_ROLE_KEY` must not be
set anywhere.** CORS preflight on both routes allows `Authorization`, and the
site's CSP `connect-src` allows `https://*.supabase.co`.

`npm run test:api` boots a **simulated Supabase** and asserts all of the above,
including the one that matters most: a second user does not see the first
user's requests.

## Request lifecycle

```
visitor → POST /api/quote
            ├─ honeypot filled?      → 201 fake-success, nothing stored
            ├─ no durable store in   → 503 before the rate-limit budget is
            │  production? (B2)         spent; the form shows e-mail,
            │                           WhatsApp and the phone line
            ├─ rate limited (3/min,  → 429; every form shows « trop d'envois
            │  10/day per IP)           récents — réessayez dans une minute »
            │                           (FR/EN/AR) instead of a generic error
            ├─ server validation +    → 400 { fields: {…} }
            │  sanitisation (control
            │  chars, <> stripped)
            ├─ store.save(record)     → id, name, phone, email, service,
            │                            message, status:"new", createdAt
            ├─ notifyCompany()        → Resend email to the company
            │                            (silently skipped if not set up)
            └─ 201 { ok, id }         → UI shows the reference
```

Record shape (document/DB):

```json
{
  "id": "uuid",
  "type": "quote | callback | support | rental | purchase | training | pilot | job | notify | withdrawal",
  "name": "…", "phone": "…", "email": "… or null", "company": "… or null",
  "wilaya": "…",
  "service": "one of SERVICES in lib/quote-core.mjs (canonical French label)",
  "message": "…",
  "status": "new",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601 (after PATCH)",
  "userId": "Supabase user id — only when a valid access token was sent"
}
```

Optional fields, present only when the form sends them (all free text is
length-capped, closed lists are checked): `prestation`, `projectName`,
`location`, `timing`, `budget` (`moins-30k | 30k-60k | 60k-150k | plus-150k |
inconnu`), `clientType` (`particulier | entreprise` — `entreprise` requires
`company`), `taxId`, `slot` (`matin | apres-midi`), `startDate` + `duration`
(required for `rental`), `training`, `headcount`, `trainingMode` (`centre |
site`), `trainingStart`, `reference` (required for `withdrawal`). Per type:
`pilot` and `rental` require `wilaya`, `job` a message of 15+ characters,
`notify` only an e-mail. The browser always sends the canonical French label
whatever the interface language.

Statuses (set from `/admin` through PATCH): `new → in_review → scheduled → done → archived`.

## Storage drivers

| Env configured                     | Backend                                   | Notes                          |
| ---------------------------------- | ----------------------------------------- | ------------------------------ |
| `UPSTASH_REDIS_REST_URL` + `TOKEN` | Upstash Redis (hash `feldrone:quotes`)    | Recommended free tier         |
| —                                  | In-memory                                 | Dev only; resets on cold start |
| `DEV_DATA_FILE` (dev runner sets it) | `.dev-data/quotes.ndjson` on disk        | Never committed (`git-ignored`) |
| — **and** `VERCEL` or `NODE_ENV=production` | **Unavailable** — every method throws | **B2:** intake answers **503** and the admin surface answers 503 |

**No silent memory fallback in production (B2).** In-memory storage is a
development convenience; on a real deployment it is a lead loss — the record
disappears at the next cold start while the visitor already holds a reference
number and has been told the team has it. `createStore()` therefore returns an
*unavailable* store when `VERCEL` or `NODE_ENV=production` is set and Upstash is
not configured, and logs the misconfiguration once at startup. `intakeQuote()`
checks for it **before** validation and **before** the rate limiter, so a
misconfigured deployment neither accepts a request it cannot keep nor burns the
visitor's budget. The form treats 503 exactly like a missing API (404/405) and
shows the direct-contact fallback: prefilled e-mail, WhatsApp and the phone
line.

**No passwords, no IPs, no visitor analytics are stored.** Phone/email/name
exist solely to answer the request. Redis values are JSON per request; the
admin route is the only reader.

**Persistence integrity (baseline R8):** any non-2xx response from the
Upstash REST proxy is a persistence failure — the store rejects it and the
API answers **503**, never a false 201 (intake) or 200 (admin). A visitor
whose request could not be persisted is told to retry or call us instead of
being handed a reference number for a record that does not exist.

## Email notifications

Set `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_TO` and intake immediately also
sends a plain-text notification (reference, contact, service, message) to
the company address. Failures never break intake (best-effort, logged
server-side).

**Every request logs its notification outcome (B2)** — a lead stored but never
announced is the same loss as a lead dropped, so it must be visible:

| Log line | Meaning |
| --- | --- |
| `info: request <id> stored; company notified by e-mail` | stored **and** announced |
| `warn: request <id> stored, but NO e-mail notification is configured …` | stored, nobody told — set the three Resend vars or read the register by hand |
| `error: request <id> stored, but the e-mail notification FAILED (<reason>)` | stored, Resend refused or was unreachable; `<reason>` is `resend:<status>` or `notify-error:<name>: <message>` |

## Deploying on Vercel

1. Import the repo (it builds `dist/` with `VITE_BASE=/` via `vercel.json`).
2. Project Settings → Environment Variables → add:
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (Upstash → Redis → REST proxy)
   - `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_TO=contact.feldrone@gmail.com`
   - `ADMIN_TOKEN` (generate: `openssl rand -hex 24`)
   - `SITE_ORIGIN=https://feldrone.vercel.app,https://feldrone.github.io` (comma list, CORS allow-list — same-origin calls need no entry)
   - Client accounts (optional, phase 9): `SUPABASE_URL`, `SUPABASE_ANON_KEY` **and** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Without all four the account surface stays hidden and the forms work anonymously. Never add `SUPABASE_SERVICE_ROLE_KEY`.
3. Optional `RATE_LIMIT_PER_MINUTE` / `RATE_LIMIT_PER_DAY` overrides.
4. Redeploy. No secret is committed; `.env*` is git-ignored (`.env.example` documents the contract).

GitHub Pages keeps working untouched: without an API, the form detects the
missing endpoint and offers the prefilled **mailto fallback** — it never
fakes a successful send.

## Local development

```bash
npm run dev          # site (vite proxies /api → :8787)
npm run dev:api      # the same handlers over node:http
npm run test:api     # end-to-end + security-regression suite (validation,
                     # bots, limits, auth, non-2xx persistence → 503 [R8],
                     # 415/413 body+content-type [R2/R7], token hardening
                     # [R3–R5], XFF buckets [R1], no fail-open [R6])
```

## Security notes

- **Server-side validation is authoritative** (the browser mirror is UX only):
  enum-checked service, phone digit-count + charset, lengths, `<>`-stripped,
  control chars removed, NFC-normalized with bidi controls and zero-width
  characters stripped (R1), 32 KB body cap enforced on Content-Length,
  pre-parsed and streamed bodies (413) — 4 KB cap on admin PATCH (R7).
- **Request hygiene**: intake and admin PATCH require an
  `application/json` Content-Type (415 otherwise) (R2).
- **Client identity**: the first caller-supplied `X-Forwarded-For` value is
  never trusted — the LAST syntactically valid forwarded IP (bounded
  IPv4/IPv6 check) is used, then the socket address, so forged values can
  neither pick arbitrary buckets nor inflate key space (R1).
- **Rate limiting**: fixed windows per client IP, 3/min + 10/day defaults.
  The window is encoded in the Redis key (`feldrone:rl:{m,d}:<ip>:<bucket>`),
  so a request can never extend its own window, and `INCR` + `EXPIRE` travel as
  separate commands in one `/pipeline` round trip (B4 — they used to be sent as
  a single malformed `INCR key EXPIRE 61` command, which Upstash rejected, so
  every deployment silently degraded to the per-instance limiter). Upstash
  calls carry a 5 s timeout; on a Redis failure the limiter falls back to a
  bounded per-instance window — it never fails open (R6).
- **Admin auth**: timing-safe Bearer comparison; missing/weak (<32 chars)
  or known-default `ADMIN_TOKEN` refuses service (surface closed, 401);
  no query-string tokens; bounded per-IP failure budget, 10/15 min → 429,
  cleared on success (R3–R5).
- **CORS**: strict allow-list from `SITE_ORIGIN`; preflight only on the two
  routes; `Vary`-free because responses never carry cross-origin data to
  unknown callers.
- **Anti-abuse**: honeypot field (bots get a fake success), no timing oracle
  on admin token comparison in hot paths, `Cache-Control: no-store` on every
  API response, `X-Content-Type-Options: nosniff`.
- **Error handling**: 400 (with per-field map), 401, 404, 405, 413, 429, 503
  — all French-readable, never stack traces, never echo raw input.
- **Security baseline (R1–R10 + R14)**: see `SECURITY_BASELINE.md` and
  `SECURITY_HARDENING_GATE_B.md` — request hygiene and client identity
  (R1), strict JSON Content-Type (R2), token hardening (R3–R5), bounded
  rate-limit resilience (R6), body-size protection (R7),
  persistence-integrity 503s (R8), report-only-only CSP + HSTS + nosniff +
  X-Frame-Options + Referrer-Policy + Permissions-Policy (R9), SHA-pinned
  least-privilege CI with a security gate (R10) and the RFC 9116
  security.txt (R14). R11–R13 are explicitly out of scope for this
  baseline.

## Admin register — `/admin` (phase 2)

`src/pages/AdminPage.tsx` is a client of the two admin routes, nothing more:

- not linked anywhere, not in the sitemap, `noindex, follow`, no public action
  bar;
- the `ADMIN_TOKEN` is typed in a field, kept in this tab's `sessionStorage`
  only, and sent as `Authorization: Bearer` — never in a query string. The
  field has its own draft state: nothing is sent until « Ouvrir le registre »
  (each keystroke used to fire a request and spend the 10-failure budget);
- `GET /api/quote-requests?limit&type&status` for the list and the filters,
  `PATCH { id, status }` for the workflow, local search, CSV export built in
  the browser from the rows on screen;
- 401/403 → « Jeton refusé… » with « Réessayer » / « Quitter »; 429 → « Trop
  de tentatives d'authentification. Réessayez dans 15 minutes. »; 503 →
  « Registre momentanément indisponible » (storage missing or failing, see
  Storage drivers); no answer → network message.

Verified at 360 px in French and Arabic against the local API (`npm run
dev:api` with `ADMIN_TOKEN` set): wrong token refused, right token lists the
register, filters and CSV work, no horizontal overflow.
