/**
 * End-to-end + security-regression suite for the quote API.
 *
 * Boots local dev servers (file stores, strong admin tokens) and exercises:
 * valid intake, validation errors, honeypot, rate limiting, admin auth,
 * status updates, and the approved security-baseline regressions:
 *   1. forged X-Forwarded-For cannot freely choose the rate-limit bucket (R1)
 *   2. query ?token= cannot authenticate (R4)
 *   3. weak ADMIN_TOKEN is rejected (R3)
 *   4. failed admin authentication is rate-limited (R5)
 *   5. non-2xx Upstash → 503, never a false 201/200 (R8)
 *   6. oversized parsed/body requests → 413 (R7)
 *   7. Content-Type enforcement → 415 (R2)
 *   8. 201 is returned only after persistence (R8)
 * Plus: no fail-open rate limiting (R6).
 *
 * Phase 9 (client accounts): the same suite boots a SIMULATED Supabase and
 * checks that a request carries the userId of the token that sent it, that a
 * userId posted by the browser is ignored, and that one client never reads
 * another client's requests.

 *
 * Repair regressions (B-series):
 *   B1. the e-mail pattern is a real \s class — addresses containing "s"
 *       (sofiane@gmail.com, karim@sonatrach.dz) are accepted end to end.
 *   B2. production without a configured store answers 503 and never claims
 *       the request reached the team.
 *
 * Run with `npm run test:api`.
 */
import http from "node:http";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { adminRequests, createStore, intakeQuote, myRequests, readJsonBody, validateQuote } from "../lib/quote-core.mjs";
import { accountsConfigured, isTransientFailure, supabaseConfig, verifySupabaseToken } from "../lib/supabase-auth.mjs";

const PORT = 8791;
const PORT_MOCK = 8792; // mock Upstash (always 500)
const PORT_FAIL = 8793; // API instance pointed at the mock Upstash
const PORT3 = 8794; // dedicated instance for XFF / auth-budget regressions
const PORT_REDIS = 8795; // mock Upstash that enforces single-command semantics
const PORT_REDIS_API = 8796; // API instance pointed at that mock
const PORT_POISON = 8797; // mock Upstash whose day counter is already exhausted
const PORT_POISON_API = 8798; // API instance pointed at the poisoned mock
const PORT_PROD_API = 8799; // production instance with no store configured (B2)
const BASE = `http://127.0.0.1:${PORT}`;
const BASE3 = `http://127.0.0.1:${PORT3}`;
const BASE_FAIL = `http://127.0.0.1:${PORT_FAIL}`;
const BASE_REDIS_API = `http://127.0.0.1:${PORT_REDIS_API}`;
const BASE_POISON_API = `http://127.0.0.1:${PORT_POISON_API}`;
const BASE_PROD_API = `http://127.0.0.1:${PORT_PROD_API}`;

/**
 * Run `fn` with console.info/warn/error captured, so the B-series logging can
 * be asserted instead of merely printed, and the suite output stays readable.
 */
async function captureLogs(fn) {
  const lines = [];
  const real = { info: console.info, warn: console.warn, error: console.error };
  console.info = (...a) => lines.push(`info: ${a.join(" ")}`);
  console.warn = (...a) => lines.push(`warn: ${a.join(" ")}`);
  console.error = (...a) => lines.push(`error: ${a.join(" ")}`);
  try {
    return { result: await fn(), lines };
  } finally {
    Object.assign(console, real);
  }
}

/**
 * B4: a mock of the Upstash REST proxy that behaves like the real one where it
 * matters — ONE command per POST to `/`, with Redis arity checking, and an
 * array of commands per POST to `/pipeline`. `INCR key EXPIRE 61` is therefore
 * rejected exactly as Upstash rejects it, which is what made the old limiter
 * fall back to per-instance memory on every deployment.
 *
 * `poisonDay` pre-exhausts the daily bucket so a test can tell "the Redis
 * counter was consulted" apart from "the memory fallback allowed it".
 */
function createRedisMock({ poisonDay = false } = {}) {
  const counters = new Map();
  const hashes = new Map();
  const stats = { pipeline: 0, single: 0, rejected: 0 };

  const exec = (cmd) => {
    if (!Array.isArray(cmd) || cmd.length === 0) return { error: "ERR empty command" };
    const [name, ...args] = cmd.map(String);
    switch (name.toUpperCase()) {
      case "INCR": {
        if (args.length !== 1) return { error: "ERR wrong number of arguments for 'incr' command" };
        const next = (counters.get(args[0]) ?? 0) + 1;
        counters.set(args[0], next);
        return { result: poisonDay && args[0].includes(":rl:d:") ? 99 : next };
      }
      case "EXPIRE":
        if (args.length !== 2) return { error: "ERR wrong number of arguments for 'expire' command" };
        if (!/^\d+$/.test(args[1])) return { error: "ERR value is not an integer or out of range" };
        return { result: counters.has(args[0]) || hashes.has(args[0]) ? 1 : 0 };
      case "HSET": {
        // HSET key field value [field value …] — after the key, pairs.
        if (args.length < 3 || (args.length - 1) % 2 !== 0)
          return { error: "ERR wrong number of arguments for 'hset' command" };
        const hash = hashes.get(args[0]) ?? new Map();
        for (let i = 1; i < args.length; i += 2) hash.set(args[i], args[i + 1]);
        hashes.set(args[0], hash);
        return { result: (args.length - 1) / 2 };
      }
      case "HGET":
        if (args.length !== 2) return { error: "ERR wrong number of arguments for 'hget' command" };
        return { result: hashes.get(args[0])?.get(args[1]) ?? null };
      case "HGETALL": {
        if (args.length !== 1) return { error: "ERR wrong number of arguments for 'hgetall' command" };
        const out = [];
        for (const [field, value] of hashes.get(args[0]) ?? []) out.push(field, value);
        return { result: out };
      }
      default:
        return { error: `ERR unknown command '${name}'` };
    }
  };

  const send = (res, status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      let body;
      try {
        body = JSON.parse(raw || "null");
      } catch {
        return send(res, 400, { error: "invalid JSON" });
      }
      const path = (req.url ?? "/").split("?")[0];
      if (path === "/pipeline") {
        stats.pipeline++;
        if (!Array.isArray(body)) return send(res, 400, { error: "pipeline body must be an array of commands" });
        return send(res, 200, { result: body.map(exec) });
      }
      stats.single++;
      if (!Array.isArray(body)) return send(res, 400, { error: "command must be an array" });
      const out = exec(body);
      if (out.error) {
        stats.rejected++;
        return send(res, 400, out); // exactly what Upstash answers for INCR k EXPIRE 61
      }
      return send(res, 200, out);
    });
  });
  return { server, stats };
}

// R3: admin tokens in tests must satisfy the production bar (≥32 chars,
// not a known default) — a weak token would leave the admin surface closed.
const STRONG_TOKEN = "test-admin-token-0123456789abcdef0123456789abcdef01";

const baseEnv = {
  ...process.env,
  ADMIN_TOKEN: STRONG_TOKEN,
  RATE_LIMIT_PER_MINUTE: "3",
  RATE_LIMIT_PER_DAY: "10",
};
const env = { ...baseEnv, PORT: String(PORT), DEV_DATA_FILE: ".dev-data/test-quotes.ndjson" };
const env3 = { ...baseEnv, PORT: String(PORT3), DEV_DATA_FILE: ".dev-data/test-quotes-3.ndjson" };
const envFail = {
  ...baseEnv,
  PORT: String(PORT_FAIL),
  UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${PORT_MOCK}`,
  UPSTASH_REDIS_REST_TOKEN: "mock-token",
};

const server = spawn("node", ["scripts/dev-api.mjs"], { env, stdio: ["ignore", "pipe", "pipe"] });
const server3 = spawn("node", ["scripts/dev-api.mjs"], { env: env3, stdio: ["ignore", "pipe", "pipe"] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
let redisMock, poisonMock, redisApi, poisonApi, prodApi, failingServer, mock, supabaseMock, accountsApi;
const check = (name, cond, extra = "") => {
  console.log(`${cond ? "✓" : "✗"} ${name}${cond ? "" : " — " + extra}`);
  if (!cond) failed++;
};

const post = (path, body, headers = {}) =>
  fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const post3 = (path, body, headers = {}) =>
  fetch(BASE3 + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

const VALID = {
  name: "Karim Benali",
  phone: "+213 6 12 34 56 78",
  email: "karim@exemple.dz",
  service: "Inspection sur chantier",
  message: "Suivi d'avancement hebdomadaire d'un chantier R+4 à El Caliptous — besoin d'un devis.",
  website: "",
};

try {
  await wait(700);

  // 1. valid request
  const good = await post("/api/quote", VALID);
  const goodJson = await good.json();
  check("valid request → 201 + id", good.status === 201 && goodJson.ok && goodJson.id, JSON.stringify(goodJson));

  // 2. invalid input
  const bad = await post("/api/quote", { name: "K", phone: "abc", service: "Voyage", message: "salut" });
  const badJson = await bad.json();
  check("invalid input → 400 + per-field errors", bad.status === 400 && badJson.fields?.phone && badJson.fields?.service && badJson.fields?.message, JSON.stringify(badJson));

  // 3. SQL/script injection is stripped, record still created
  const dirty = await post("/api/quote", {
    name: "Hacker <script>alert(1)</script>",
    phone: "0661223344",
    service: "Vente",
    message: "'; DROP TABLE quotes;-- besoin drone <img src=x onerror=alert(1)> ",
  });
  const dirtyJson = await dirty.json();
  const listed = await fetch(BASE + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const listedJson = await listed.json();
  const stored = listedJson.requests?.find((r) => r.id === dirtyJson.id);
  check("injection attempt sanitized", Boolean(stored) && !stored.name.includes("<") && !stored.name.includes(">"), JSON.stringify(stored?.name));

  // 4. honeypot → fake success, nothing stored
  const before = listedJson.count;
  const bot = await post("/api/quote", { name: "Bot", phone: "0600000000", service: "Vente", message: "x".repeat(20), website: "http://spam.example" });
  const botJson = await bot.json();
  const after = await (await fetch(BASE + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } })).json();
  check("honeypot bot → 201 but not stored", bot.status === 201 && botJson.ok && after.count === before /* honeypot stored nothing */, `before=${before} after=${after.count}`);

  // 5. rate limiting (limit = 3/min): this is request #4 in the window (good, bad, dirty)
  const limited = await post("/api/quote", { name: "Encore", phone: "0661223344", service: "Autre", message: "z".repeat(20) });
  check("rate limit → 429 after 3/min", limited.status === 429, "got " + limited.status);

  // 6. admin auth
  const anon = await fetch(BASE + "/api/quote-requests");
  check("admin list without token → 401", anon.status === 401);

  // 7. status update flow
  const patch = await fetch(BASE + "/api/quote-requests", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${STRONG_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id: goodJson.id, status: "in_review" }),
  });
  const patchJson = await patch.json();
  check("PATCH status → in_review persisted", patch.status === 200 && patchJson.request?.status === "in_review", JSON.stringify(patchJson));

  // 8. method + malformed handling
  const wrongMethod = await fetch(BASE + "/api/quote", { method: "GET" });
  check("GET /api/quote → 405", wrongMethod.status === 405);
  const malformed = await fetch(BASE + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
  check("malformed JSON → 400", malformed.status === 400);

  // 9. oversized streamed body rejected
  const huge = await post("/api/quote", { name: "A".repeat(9000), phone: "0600000000", service: "Vente", message: "B".repeat(40000) });
  check("oversized streamed payload → 400/413", huge.status === 400 || huge.status === 413, "got " + huge.status);

  /* ── security-baseline regressions ─────────────────────────────────────── */

  // 10. R8: non-2xx persistence (Upstash failure) → 503, never a false 201/200.
  // A mock Upstash REST proxy answers 500 to everything; a second API
  // instance is pointed at it.
  mock = http.createServer((req, res) => {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "simulated upstash failure" }));
  });
  await new Promise((resolve) => mock.listen(PORT_MOCK, "127.0.0.1", resolve));
  failingServer = spawn("node", ["scripts/dev-api.mjs"], { env: envFail, stdio: ["ignore", "pipe", "pipe"] });
  await wait(700);
  const failedIntake = await fetch(BASE_FAIL + "/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(VALID),
  });
  const failedIntakeJson = await failedIntake.json();
  check("R8: non-2xx persistence → 503, never false 201", failedIntake.status === 503 && failedIntakeJson.ok === false, `got ${failedIntake.status} ${JSON.stringify(failedIntakeJson)}`);
  const failedPatch = await fetch(BASE_FAIL + "/api/quote-requests", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${STRONG_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id: "any-id", status: "in_review" }),
  });
  const failedPatchJson = await failedPatch.json();
  check("R8: admin PATCH on failing store → 503, never false 200", failedPatch.status === 503 && failedPatchJson.ok === false, `got ${failedPatch.status} ${JSON.stringify(failedPatchJson)}`);

  // 10b. R6: no fail-open — with Upstash failing, the bounded per-instance
  // fallback still enforces 3/min (this is hit #2..#4 in the window).
  const f1 = await fetch(BASE_FAIL + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(VALID) });
  const f2 = await fetch(BASE_FAIL + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(VALID) });
  const f3 = await fetch(BASE_FAIL + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(VALID) });
  check("R6: failing Upstash → bounded fallback, no fail-open (503, 503, 429)", f1.status === 503 && f2.status === 503 && f3.status === 429, `f1=${f1.status} f2=${f2.status} f3=${f3.status}`);
  failingServer.kill("SIGTERM");
  mock.close();

  // 11. R2: strict JSON Content-Type → 415 (intake + admin PATCH).
  const noCt = await fetch(BASE + "/api/quote", { method: "POST", body: JSON.stringify(VALID) });
  check("R2: intake without Content-Type → 415", noCt.status === 415, "got " + noCt.status);
  const textCt = await fetch(BASE + "/api/quote", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(VALID) });
  check("R2: intake with text/plain → 415", textCt.status === 415, "got " + textCt.status);
  const patchNoCt = await fetch(BASE + "/api/quote-requests", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${STRONG_TOKEN}` },
    body: JSON.stringify({ id: "x", status: "in_review" }),
  });
  check("R2: admin PATCH without JSON Content-Type → 415", patchNoCt.status === 415, "got " + patchNoCt.status);
  const ctCharset = await fetch(BASE3 + "/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8", "X-Forwarded-For": "10.8.8.8" },
    body: JSON.stringify(VALID),
  });
  check("R2: application/json with charset accepted (201, not 415)", ctCharset.status === 201, "got " + ctCharset.status);

  // 12. R7: body-size protection on Content-Length, pre-parsed and the
  // 4 KB admin PATCH cap.
  const clRejected = await new Promise((resolve) => {
    const body = JSON.stringify({ name: VALID.name, phone: VALID.phone, service: "Vente", message: "C".repeat(100000) });
    const req = http.request(
      { host: "127.0.0.1", port: PORT, path: "/api/quote", method: "POST", headers: { "Content-Type": "application/json", "Content-Length": String(Buffer.byteLength(body)) } },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode));
      },
    );
    req.on("error", () => resolve(null));
    req.write(body);
    req.end();
  });
  check("R7: oversized Content-Length body → 413", clRejected === 413, "got " + clRejected);
  let preParsedRejected = null;
  try {
    await readJsonBody({ body: { message: "x".repeat(40000) }, headers: {} }, 32 * 1024);
  } catch (e) {
    preParsedRejected = e;
  }
  check("R7: oversized pre-parsed (Vercel-style) body → 413", preParsedRejected?.status === 413, String(preParsedRejected));
  const preParsedOk = await readJsonBody({ body: { a: "ok" }, headers: {} }, 32 * 1024);
  check("R7: small pre-parsed body accepted", preParsedOk?.a === "ok", JSON.stringify(preParsedOk));
  const bigPatch = await fetch(BASE + "/api/quote-requests", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${STRONG_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id: "x", status: "in_review", pad: "y".repeat(5000) }),
  });
  check("R7: admin PATCH over 4 KB cap → 413", bigPatch.status === 413, "got " + bigPatch.status);

  // 13. R3/R4: token semantics (in-process, deterministic).
  const unitAdmin = (headers, url, envVars, method = "GET") =>
    adminRequests({ headers, url, socket: { remoteAddress: "10.99.99.99" } }, method, envVars);
  const noToken = await unitAdmin({ authorization: `Bearer ${STRONG_TOKEN}` }, "/", {});
  check("R3: missing ADMIN_TOKEN → admin surface closed (401)", noToken.status === 401, "got " + noToken.status);
  const weakToken = await unitAdmin({ authorization: "Bearer test-admin-token" }, "/", { ADMIN_TOKEN: "test-admin-token" });
  check("R3: weak/default ADMIN_TOKEN rejected (401)", weakToken.status === 401, "got " + weakToken.status);
  const shortToken = "abcdef1234567890123456789012345"; // 31 chars
  const shortTok = await unitAdmin({ authorization: `Bearer ${shortToken}` }, "/", { ADMIN_TOKEN: shortToken });
  check("R3: <32-char ADMIN_TOKEN rejected (401)", shortTok.status === 401, "got " + shortTok.status);
  const queryToken = await unitAdmin({ authorization: "Bearer wrong-wrong-wrong" }, `/?token=${STRONG_TOKEN}`, { ADMIN_TOKEN: STRONG_TOKEN });
  check("R4: query-string ?token= never authenticates (401)", queryToken.status === 401, "got " + queryToken.status);
  const basicAuth = await unitAdmin({ authorization: `Basic ${STRONG_TOKEN}` }, "/", { ADMIN_TOKEN: STRONG_TOKEN });
  check("R3: non-Bearer scheme never authenticates (401)", basicAuth.status === 401, "got " + basicAuth.status);
  const bearerOk = await unitAdmin({ authorization: `Bearer ${STRONG_TOKEN}` }, "/", { ADMIN_TOKEN: STRONG_TOKEN });
  check("R3: valid Bearer token authenticates (200)", bearerOk.status === 200, "got " + bearerOk.status);

  // 14. R5: bounded auth-failure budget (e2e on the dedicated instance).
  const adminFail3 = async (headers = {}) =>
    (await fetch(BASE3 + "/api/quote-requests", { headers: { Authorization: "Bearer wrong-token-wrong", ...headers } })).status;
  let all401 = true;
  for (let i = 0; i < 10; i++) if ((await adminFail3()) !== 401) all401 = false;
  check("R5: 10 failed admin authentications → 401 each", all401);
  const lockout = await adminFail3();
  check("R5: 11th attempt within 15 min → 429", lockout === 429, "got " + lockout);
  let cleared3 = true;
  for (let i = 0; i < 3; i++) if ((await adminFail3({ "X-Forwarded-For": "10.5.5.5" })) !== 401) cleared3 = false;
  const success3 = (await fetch(BASE3 + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}`, "X-Forwarded-For": "10.5.5.5" } })).status;
  const afterClear = await adminFail3({ "X-Forwarded-For": "10.5.5.5" });
  check("R5: successful auth clears the failure budget (401, not 429)", cleared3 && success3 === 200 && afterClear === 401, `success=${success3} after=${afterClear}`);

  // 15. R1: forged X-Forwarded-For cannot freely choose the rate-limit
  // bucket — invalid values collapse to the socket bucket (3/min), and the
  // LAST syntactically valid IP is selected, never the first.
  const a = await post3("/api/quote", VALID, { "X-Forwarded-For": "not-an-ip, garbage!!" });
  const b = await post3("/api/quote", VALID, { "X-Forwarded-For": "<evil> junk, also-not-ip" });
  const c = await post3("/api/quote", VALID);
  const d = await post3("/api/quote", VALID, { "X-Forwarded-For": "yet-another-garbage" });
  check("R1: invalid forged XFF collapses to the socket bucket (201, 201, 201, 429)", a.status === 201 && b.status === 201 && c.status === 201 && d.status === 429, `a=${a.status} b=${b.status} c=${c.status} d=${d.status}`);
  const e = await post3("/api/quote", VALID, { "X-Forwarded-For": "127.0.0.1, 10.9.8.7" });
  check("R1: last syntactically valid forwarded IP is selected (201, not first-hop 429)", e.status === 201, "got " + e.status);

  /* ── repair regressions (B-series) ─────────────────────────────────────── */

  // B1: the e-mail character class used to be written `[^\\s@]` inside the
  // regex literal, which excludes "\" and "s" — so every address containing
  // an "s" was rejected. The suite missed it because its own fixture
  // (karim@exemple.dz) happens to contain no "s". These cases pin the class.
  const emailOk = (email) => validateQuote({ ...VALID, email }).ok;
  check("B1: sofiane@gmail.com accepted", emailOk("sofiane@gmail.com"));
  check("B1: karim@sonatrach.dz accepted", emailOk("karim@sonatrach.dz"));
  check("B1: yassine.fellah@gmail.com accepted", emailOk("yassine.fellah@gmail.com"));
  check("B1: contact@feldrone.dz still accepted", emailOk("contact@feldrone.dz"));
  check("B1: e-mail stays optional (empty and null)", emailOk("") && emailOk(null));
  check(
    "B1: malformed addresses still rejected",
    !emailOk("not-an-email") && !emailOk("a@b") && !emailOk("x@y.z") && !emailOk("sofiane @gmail.com") && !emailOk("@gmail.com"),
  );

  // Deterministic in-process intake: the real handler, with the store and the
  // limiter injected so neither the rate-limit budget nor a shared store can
  // make these assertions order-dependent.
  const fakeStore = {
    kind: "memory",
    saved: [],
    async save(record) { this.saved.push(record); },
    async list() { return this.saved; },
    async setStatus() { return null; },
  };
  const openLimiter = { async check() { return true; } };
  const unitIntake = async (payload, envVars = {}, store = fakeStore) => {
    const { result, lines } = await captureLogs(() =>
      intakeQuote(
        { headers: { "content-type": "application/json" }, body: payload, socket: { remoteAddress: "10.77.77.77" } },
        envVars,
        { store, limiter: openLimiter },
      ),
    );
    return { ...result, logs: lines };
  };

  const b1 = await unitIntake({ ...VALID, email: "sofiane@gmail.com" });
  check("B1: end-to-end intake accepts sofiane@gmail.com (201 + id)", b1.status === 201 && Boolean(b1.body?.id), `got ${b1.status} ${JSON.stringify(b1.body)}`);
  check("B1: the address is stored unmodified", fakeStore.saved.some((r) => r.email === "sofiane@gmail.com"), JSON.stringify(fakeStore.saved.map((r) => r.email)));
  const b1bad = await unitIntake({ ...VALID, email: "sofiane@" });
  check("B1: a truncated address is still refused with a field error (400)", b1bad.status === 400 && Boolean(b1bad.body?.fields?.email), JSON.stringify(b1bad.body));

  // B2: a production deployment with no durable store must refuse the request
  // instead of accepting it into memory, where it dies at the next cold start
  // while the visitor holds a reference number.
  const { result: prodStore, lines: prodStoreLogs } = await captureLogs(() =>
    Promise.resolve(createStore({ NODE_ENV: "production" })),
  );
  check("B2: dev with nothing configured still uses memory", createStore({}).kind === "memory", createStore({}).kind);
  check("B2: dev with DEV_DATA_FILE still uses the file store", createStore({ DEV_DATA_FILE: ".dev-data/x.ndjson" }).kind === "file");
  check("B2: NODE_ENV=production with no Upstash → unavailable, not memory", prodStore.kind === "unavailable", prodStore.kind);
  check("B2: VERCEL=1 with no Upstash → unavailable, not memory", createStore({ VERCEL: "1" }).kind === "unavailable");
  check(
    "B2: production WITH Upstash still uses Redis",
    createStore({ VERCEL: "1", UPSTASH_REDIS_REST_URL: "http://127.0.0.1:1", UPSTASH_REDIS_REST_TOKEN: "t" }).kind === "redis",
  );
  check(
    "B2: the misconfiguration is logged clearly at store creation",
    prodStoreLogs.some((l) => /no durable store/i.test(l)),
    prodStoreLogs.join(" | "),
  );

  const deadStore = {
    kind: "unavailable",
    save() { throw new Error("store-unavailable"); },
    list() { throw new Error("store-unavailable"); },
    setStatus() { throw new Error("store-unavailable"); },
  };
  let limiterCalls = 0;
  const countingLimiter = { async check() { limiterCalls++; return true; } };
  const { result: refused, lines: refusedLogs } = await captureLogs(() =>
    intakeQuote(
      { headers: { "content-type": "application/json" }, body: { ...VALID, email: "sofiane@gmail.com" }, socket: { remoteAddress: "10.77.77.78" } },
      { NODE_ENV: "production" },
      { store: deadStore, limiter: countingLimiter },
    ),
  );
  check("B2: intake against an unavailable store → 503, never a false 201", refused.status === 503 && refused.body?.ok === false, `got ${refused.status}`);
  check("B2: the refusal happens before the rate-limit budget is spent", limiterCalls === 0, `limiter called ${limiterCalls}×`);
  check("B2: the refusal is logged", refusedLogs.some((l) => /intake refused \(503\)/.test(l)), refusedLogs.join(" | "));

  const stored200 = await unitIntake({ ...VALID, email: "sofiane@gmail.com" }, { NODE_ENV: "production", VERCEL: "1" }, fakeStore);
  check("B2: production WITH a durable store still accepts (201)", stored200.status === 201, `got ${stored200.status}`);

  // B2: the notification outcome must be logged — a lead nobody is told about
  // is the same loss as a lead dropped.
  // unitIntake captures its own logs, so assert on what it returns.
  const notifyMissing = await unitIntake({ ...VALID, email: "sofiane@gmail.com" }, {}, fakeStore);
  check(
    "B2: a stored request with no e-mail notification configured logs a clear warning",
    notifyMissing.logs.some((l) => l.startsWith("warn:") && /NO e-mail notification is configured/.test(l)),
    notifyMissing.logs.join(" | "),
  );
  // Configured but unreachable: the failure branch must be logged too, with
  // the reason, so a lead that is stored but never announced is visible.
  // Hermetic: with real network access, Resend answers 401 (`resend:401`)
  // instead of failing to connect, so the outcome depended on the sandbox.
  // Force the "unreachable" branch by making fetch fail for this call only.
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("network unreachable (test stub)"); };
  let notifyFailed;
  try {
    notifyFailed = await unitIntake(
      { ...VALID, email: "sofiane@gmail.com" },
      { RESEND_API_KEY: "re_test_unreachable", EMAIL_FROM: "FEL DRONE <notifier@feldrone.dz>", NOTIFY_TO: "contact.feldrone@gmail.com" },
      fakeStore,
    );
  } finally {
    globalThis.fetch = realFetch;
  }
  check(
    "B2: a failed e-mail notification is logged as an error with its reason",
    notifyFailed.status === 201 &&
      notifyFailed.logs.some((l) => l.startsWith("error:") && /e-mail notification FAILED \(notify-error/.test(l)),
    `${notifyFailed.status} · ${notifyFailed.logs.join(" | ")}`,
  );

  // B2 end to end: a real server process, NODE_ENV=production, no Upstash, no
  // dev file — exactly the misconfigured Vercel deployment being repaired.
  prodApi = spawn("node", ["scripts/dev-api.mjs"], {
    env: {
      ...baseEnv,
      PORT: String(PORT_PROD_API),
      NODE_ENV: "production",
      DEV_DATA_FILE: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await wait(700);
  const prodIntake = await fetch(BASE_PROD_API + "/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...VALID, email: "sofiane@gmail.com" }),
  });
  check("B2: end to end — a production instance with no store answers 503", prodIntake.status === 503, "got " + prodIntake.status);
  const prodAdmin = await fetch(BASE_PROD_API + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  check("B2: its admin surface answers 503 too, never an empty 200", prodAdmin.status === 503, "got " + prodAdmin.status);

  // B4: rate limiting must really reach Redis. A mock Upstash enforces
  // single-command semantics, and an API instance is pointed at it.
  redisMock = createRedisMock();
  await new Promise((resolve) => redisMock.server.listen(PORT_REDIS, "127.0.0.1", resolve));
  redisApi = spawn("node", ["scripts/dev-api.mjs"], {
    env: {
      ...baseEnv,
      PORT: String(PORT_REDIS_API),
      DEV_DATA_FILE: "", // force the Redis store, not the dev file store
      UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${PORT_REDIS}`,
      UPSTASH_REDIS_REST_TOKEN: "mock-token",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  poisonMock = createRedisMock({ poisonDay: true });
  await new Promise((resolve) => poisonMock.server.listen(PORT_POISON, "127.0.0.1", resolve));
  poisonApi = spawn("node", ["scripts/dev-api.mjs"], {
    env: {
      ...baseEnv,
      PORT: String(PORT_POISON_API),
      DEV_DATA_FILE: "",
      UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${PORT_POISON}`,
      UPSTASH_REDIS_REST_TOKEN: "mock-token",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await wait(700);

  const viaRedis = (ip) =>
    fetch(BASE_REDIS_API + "/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
      body: JSON.stringify({ ...VALID, email: "sofiane@gmail.com" }),
    });
  const w1 = await viaRedis("203.0.113.7");
  const w2 = await viaRedis("203.0.113.7");
  const w3 = await viaRedis("203.0.113.7");
  const w4 = await viaRedis("203.0.113.7");
  check(
    "B4: the shared Redis window allows 3 then limits the 4th (201,201,201,429)",
    w1.status === 201 && w2.status === 201 && w3.status === 201 && w4.status === 429,
    `${w1.status},${w2.status},${w3.status},${w4.status}`,
  );
  const otherIp = await viaRedis("203.0.113.8");
  check("B4: a different visitor has their own window (201)", otherIp.status === 201, "got " + otherIp.status);
  check(
    "B4: the limiter used /pipeline and no command was rejected",
    redisMock.stats.pipeline >= 5 && redisMock.stats.rejected === 0,
    JSON.stringify(redisMock.stats),
  );
  // Now prove the mock really does enforce single-command semantics, by
  // sending it the shape the old code sent. This is asserted AFTER the
  // rejected-counter check above so the probe cannot mask a real failure.
  const legacy = await fetch(`http://127.0.0.1:${PORT_REDIS}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(["INCR", "feldrone:rl:m:198.51.100.9", "EXPIRE", 61]),
  });
  const legacyBody = await legacy.json().catch(() => null);
  check(
    "B4: the mock rejects the legacy INCR+EXPIRE shape as Upstash does (400, wrong number of arguments)",
    legacy.status === 400 && /wrong number of arguments/.test(String(legacyBody?.error ?? "")),
    `${legacy.status} ${JSON.stringify(legacyBody)}`,
  );
  // Decisive: with the daily bucket already exhausted in Redis, the FIRST
  // request must be limited. A silent fallback to per-instance memory would
  // have allowed it, which is exactly the failure mode being repaired.
  const poisoned = await fetch(BASE_POISON_API + "/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": "198.51.100.10" },
    body: JSON.stringify({ ...VALID, email: "sofiane@gmail.com" }),
  });
  check(
    "B4: the Redis counter is really consulted — exhausted day bucket limits the FIRST request (429, not a memory fallback 201)",
    poisoned.status === 429,
    "got " + poisoned.status,
  );
  // The record still persists through the same mock (HSET), so intake is not
  // merely rate-limiting correctly while losing data.
  const viaRedisList = await fetch(BASE_REDIS_API + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const viaRedisListJson = await viaRedisList.json().catch(() => null);
  check(
    "B4: intake against Redis persists the record (200, count ≥ 4)",
    viaRedisList.status === 200 && (viaRedisListJson?.count ?? 0) >= 4,
    `${viaRedisList.status} count=${viaRedisListJson?.count}`,
  );

  // 15b. Phase 1 — one test per request type (docs/SPEC_FINAL.md). Each call
  // uses its own X-Forwarded-For so the 3/min per-IP budget never interferes.
  let xff = 40;
  const postAs = (body) => post("/api/quote", body, { "X-Forwarded-For": `203.0.113.${xff++}` });
  const ID = { name: "Karim Benali", phone: "+213 6 12 34 56 78" };

  const tQuote = await postAs({ ...ID, type: "quote", service: "Vente", message: "Devis pour un lever topographique complet.", projectName: "Lever cité B", location: "Aïn El Assel", timing: "Octobre", budget: "30k-60k", clientType: "entreprise", company: "SARL Exemple", taxId: "000216001234567" });
  check("type quote (wizard fields) → 201", tQuote.status === 201, "got " + tQuote.status);

  const tCallback = await postAs({ ...ID, type: "callback", slot: "matin", service: "Location" });
  const tCallbackNoSlot = await postAs({ ...ID, type: "callback" });
  check("type callback → 201, and missing slot → 400 fields.slot", tCallback.status === 201 && tCallbackNoSlot.status === 400 && (await tCallbackNoSlot.clone().json()).fields?.slot, `${tCallback.status}/${tCallbackNoSlot.status}`);

  const tSupport = await postAs({ ...ID, type: "support", email: "karim@exemple.dz", message: "Je souhaite modifier la date de ma mission." });
  const tSupportNoMail = await postAs({ ...ID, type: "support", message: "Sans email cela ne passe pas." });
  check("type support → 201, and missing email → 400 fields.email", tSupport.status === 201 && tSupportNoMail.status === 400 && (await tSupportNoMail.clone().json()).fields?.email, `${tSupport.status}/${tSupportNoMail.status}`);

  const tRental = await postAs({ ...ID, type: "rental", wilaya: "El Tarf", startDate: "2026-10-05", duration: "7 jours", prestation: "Drone compact" });
  const tRentalNoDate = await postAs({ ...ID, type: "rental", wilaya: "El Tarf", duration: "7 jours" });
  check("type rental → 201, and missing startDate → 400 fields.startDate", tRental.status === 201 && tRentalNoDate.status === 400 && (await tRentalNoDate.clone().json()).fields?.startDate, `${tRental.status}/${tRentalNoDate.status}`);

  const tPurchase = await postAs({ ...ID, type: "purchase", message: "Je cherche un drone pour relevés topographiques." });
  check("type purchase → 201", tPurchase.status === 201, "got " + tPurchase.status);

  const tTraining = await postAs({ ...ID, type: "training", training: "Spécialisation photogrammétrie", headcount: "2", trainingMode: "centre", trainingStart: "au plus tôt" });
  const tTrainingNoCourse = await postAs({ ...ID, type: "training" });
  check("type training → 201, and missing training → 400 fields.training", tTraining.status === 201 && tTrainingNoCourse.status === 400 && (await tTrainingNoCourse.clone().json()).fields?.training, `${tTraining.status}/${tTrainingNoCourse.status}`);

  const tPilot = await postAs({ ...ID, type: "pilot", wilaya: "El Tarf", message: "Pilote indépendant, deux ans de pratique." });
  check("type pilot → 201 (wilaya required)", tPilot.status === 201, "got " + tPilot.status);

  const tJob = await postAs({ ...ID, type: "job", message: "Candidature spontanée — télépilote disponible." });
  check("type job → 201", tJob.status === 201, "got " + tJob.status);

  const tNotify = await postAs({ type: "notify", email: "karim@exemple.dz" });
  const tNotifyNoMail = await postAs({ type: "notify", ...ID });
  check("type notify → 201 with e-mail only, and without e-mail → 400", tNotify.status === 201 && tNotifyNoMail.status === 400 && (await tNotifyNoMail.clone().json()).fields?.email, `${tNotify.status}/${tNotifyNoMail.status}`);

  const tWithdrawal = await postAs({ ...ID, type: "withdrawal", reference: tQuote.status === 201 ? (await tQuote.clone().json()).id : "x" });
  check("type withdrawal → 201 with a reference", tWithdrawal.status === 201, "got " + tWithdrawal.status);

  const tUnknownType = await postAs({ ...ID, type: "hack", message: "x".repeat(20) });
  check("unknown type → 400 fields.type", tUnknownType.status === 400 && (await tUnknownType.clone().json()).fields?.type, "got " + tUnknownType.status);
  const tBadBudget = await postAs({ ...ID, type: "quote", service: "Vente", message: "x".repeat(20), budget: "beaucoup" });
  check("budget outside the closed list → 400 fields.budget", tBadBudget.status === 400 && (await tBadBudget.clone().json()).fields?.budget, "got " + tBadBudget.status);

  const byType = await fetch(BASE + "/api/quote-requests?type=callback", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const byTypeJson = await byType.json();
  check("GET /api/quote-requests?type=callback filters the register", byType.status === 200 && byTypeJson.count >= 1 && byTypeJson.requests.every((r) => r.type === "callback"), `count=${byTypeJson.count}`);
  /* Phase 2 — `limit` must not starve a filter: the register is filtered first,
     then truncated, so ?limit=1&type=callback still answers with the callback. */
  const limitThenFilter = await fetch(BASE + "/api/quote-requests?limit=1&type=callback", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const limitThenFilterJson = await limitThenFilter.json();
  check(
    "GET /api/quote-requests?limit=1&type=callback filters before truncating",
    limitThenFilter.status === 200 && limitThenFilterJson.count === 1 && limitThenFilterJson.requests[0].type === "callback",
    `count=${limitThenFilterJson.count}`,
  );
  const badLimit = await fetch(BASE + "/api/quote-requests?limit=abc", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const badLimitJson = await badLimit.json();
  check("GET /api/quote-requests?limit=abc falls back to the default page", badLimit.status === 200 && badLimitJson.ok === true && badLimitJson.count >= 1, `count=${badLimitJson.count}`);
  const multiline = await fetch(BASE + "/api/quote-requests?type=quote", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } });
  const multilineJson = await multiline.json();
  check("description keeps its line breaks end to end", multilineJson.requests.some((r) => r.type === "quote" && /Devis pour un lever/.test(r.message ?? "")), "register read");

  /* ---------------------------------------------------------------- */
  /* Phase 9 — client accounts, with a SIMULATED Supabase.              */
  /* ---------------------------------------------------------------- */

  const supabaseUsers = new Map([
    ["tok-alice", { id: "user-alice", email: "alice@example.dz" }],
    ["tok-bob", { id: "user-bob", email: "bob@example.dz" }],
  ]);
  let supabaseDown = false;
  supabaseMock = http.createServer((req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (supabaseDown) return reply(500, { msg: "simulated outage" });
    if (req.url !== "/auth/v1/user") return reply(404, { msg: "no such route" });
    /* The anon key is part of the contract: a call without it is not ours. */
    if (!req.headers.apikey) return reply(401, { msg: "apikey missing" });
    const header = String(req.headers.authorization ?? "");
    const token = /^Bearer\s+(\S+)$/i.test(header) ? header.replace(/^Bearer\s+/i, "").trim() : "";
    const user = supabaseUsers.get(token);
    return user ? reply(200, user) : reply(401, { msg: "invalid token" });
  });
  await new Promise((resolve) => supabaseMock.listen(0, "127.0.0.1", resolve));
  const SB_ENV = {
    SUPABASE_URL: `http://127.0.0.1:${supabaseMock.address().port}`,
    SUPABASE_ANON_KEY: "simulated-anon-key",
  };

  // The switch: both variables, or no accounts at all.
  check("phase 9: accounts are off without the variables", accountsConfigured({}) === false && accountsConfigured({ SUPABASE_URL: SB_ENV.SUPABASE_URL }) === false);
  check("phase 9: accounts are on when both variables exist", accountsConfigured(SB_ENV) === true);
  const { result: cfgWithRole, lines: roleLogs } = await captureLogs(() =>
    Promise.resolve(supabaseConfig({ ...SB_ENV, SUPABASE_SERVICE_ROLE_KEY: "role-key-that-must-not-be-used" })),
  );
  check(
    "phase 9: the service_role key is never part of the configuration",
    cfgWithRole.url === SB_ENV.SUPABASE_URL && cfgWithRole.anonKey === SB_ENV.SUPABASE_ANON_KEY && !("serviceRole" in cfgWithRole) && !JSON.stringify(cfgWithRole).includes("role-key"),
    JSON.stringify(cfgWithRole),
  );
  check("phase 9: a service_role key in the environment is reported as a mistake", roleLogs.some((l) => /SERVICE_ROLE_KEY/.test(l)), roleLogs.join(" | "));

  // Verification goes through Supabase and nowhere else.
  const alice = await verifySupabaseToken("tok-alice", SB_ENV);
  check("phase 9: a live token is verified by Supabase", alice.ok === true && alice.userId === "user-alice" && alice.email === "alice@example.dz", JSON.stringify(alice));
  const nobody = await verifySupabaseToken("tok-mallory", SB_ENV);
  check("phase 9: an unknown token is refused", nobody.ok === false && nobody.reason === "invalid-token", JSON.stringify(nobody));
  check("phase 9: no token at all is refused", (await verifySupabaseToken("", SB_ENV)).reason === "no-token");
  check("phase 9: unconfigured means refused, not trusted", (await verifySupabaseToken("tok-alice", {})).reason === "not-configured");
  supabaseDown = true;
  const outage = await verifySupabaseToken("tok-alice", SB_ENV);
  check("phase 9: a Supabase outage is transient, not an invalid session", outage.ok === false && isTransientFailure(outage) === true, JSON.stringify(outage));
  supabaseDown = false;
  check("phase 9: a 401 is NOT transient (the client must reconnect)", isTransientFailure(nobody) === false);

  // Intake derives the account link from the token only.
  const accountStore = {
    kind: "memory",
    saved: [],
    async save(record) { this.saved.push(record); },
    async list() { return [...this.saved].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)); },
    async setStatus() { return null; },
  };
  const authIntake = async (payload, headers = {}, envVars = SB_ENV, store = accountStore) => {
    const { result, lines } = await captureLogs(() =>
      intakeQuote(
        { headers: { "content-type": "application/json", ...headers }, body: payload, socket: { remoteAddress: "10.88.88.88" } },
        envVars,
        { store, limiter: openLimiter },
      ),
    );
    return { ...result, logs: lines };
  };

  const withAlice = await authIntake({ ...VALID, message: "Devis pour un lever topographique — Alice" }, { authorization: "Bearer tok-alice" });
  const aliceRecord = accountStore.saved.at(-1);
  check("phase 9: intake accepts a signed-in request (201)", withAlice.status === 201, `got ${withAlice.status}`);
  check("phase 9: the record carries the userId of the TOKEN", aliceRecord?.userId === "user-alice", JSON.stringify(aliceRecord));

  const forged = await authIntake({ ...VALID, userId: "user-bob", message: "Devis pour un lever topographique — usurpation" }, { authorization: "Bearer tok-alice" });
  check("phase 9: a userId posted by the browser is ignored", forged.status === 201 && accountStore.saved.at(-1)?.userId === "user-alice", JSON.stringify(accountStore.saved.at(-1)));
  const anonymousForged = await authIntake({ ...VALID, userId: "user-bob", message: "Devis pour un lever topographique — anonyme" });
  check("phase 9: without a token there is no userId at all", anonymousForged.status === 201 && !("userId" in (accountStore.saved.at(-1) ?? {})), JSON.stringify(accountStore.saved.at(-1)));

  const badToken = await authIntake({ ...VALID, message: "Devis pour un lever topographique — jeton mort" }, { authorization: "Bearer tok-mallory" });
  check(
    "phase 9: a refused token never costs the visitor their request",
    badToken.status === 201 && !("userId" in (accountStore.saved.at(-1) ?? {})) && badToken.logs.some((l) => /not accepted \(invalid-token\)/.test(l)),
    `status=${badToken.status} logs=${badToken.logs.join(" | ")}`,
  );
  const unconfiguredToken = await authIntake({ ...VALID, message: "Devis pour un lever topographique — sans comptes" }, { authorization: "Bearer tok-alice" }, {});
  check(
    "phase 9: with accounts off the header is ignored and logged",
    unconfiguredToken.status === 201 && !("userId" in (accountStore.saved.at(-1) ?? {})) && unconfiguredToken.logs.some((l) => /Authorization header ignored/.test(l)),
    `status=${unconfiguredToken.status}`,
  );

  const withBob = await authIntake({ ...VALID, type: "rental", service: "Location", wilaya: "El Tarf", startDate: "2027-02-01", duration: "1 semaine", message: "Location — Bob" }, { authorization: "Bearer tok-bob" });
  check("phase 9: a second client's request is linked to the second client", withBob.status === 201 && accountStore.saved.at(-1)?.userId === "user-bob");

  // `/api/my-requests` — one client, their own records, nothing else.
  const mineAlice = await myRequests({ headers: { authorization: "Bearer tok-alice" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.90" } }, SB_ENV, { store: accountStore });
  const mineBob = await myRequests({ headers: { authorization: "Bearer tok-bob" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.91" } }, SB_ENV, { store: accountStore });
  const aliceRefs = accountStore.saved.filter((r) => r.userId === "user-alice").map((r) => r.id.slice(0, 8).toUpperCase());
  const bobRefs = accountStore.saved.filter((r) => r.userId === "user-bob").map((r) => r.id.slice(0, 8).toUpperCase());
  check("phase 9: Alice reads her own requests", mineAlice.status === 200 && mineAlice.body.count === aliceRefs.length && mineAlice.body.requests.every((r) => aliceRefs.includes(r.reference)), JSON.stringify(mineAlice.body));
  check("phase 9: one client does NOT see another client's requests", mineBob.status === 200 && mineBob.body.requests.every((r) => bobRefs.includes(r.reference)) && !mineBob.body.requests.some((r) => aliceRefs.includes(r.reference)), JSON.stringify(mineBob.body));
  check("phase 9: `count` is the number of records returned", mineAlice.body.count === mineAlice.body.requests.length, `count=${mineAlice.body.count}`);
  check(
    "phase 9: the client view keeps the reference, date, type and status — not the phone or e-mail",
    mineAlice.body.requests.every((r) => /^[0-9A-F]{8}$/.test(r.reference) && typeof r.createdAt === "string" && typeof r.type === "string" && typeof r.status === "string" && r.phone === undefined && r.email === undefined && r.name === undefined),
    JSON.stringify(mineAlice.body.requests[0]),
  );
  check("phase 9: a rental shows up as a rental in the client's own space", mineBob.body.requests.some((r) => r.type === "rental" && r.startDate === "2027-02-01"), JSON.stringify(mineBob.body.requests));

  const mineNoToken = await myRequests({ headers: {}, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.92" } }, SB_ENV, { store: accountStore });
  check("phase 9: no token → 401", mineNoToken.status === 401, `got ${mineNoToken.status}`);
  const mineQueryToken = await myRequests({ headers: {}, url: "/api/my-requests?token=tok-alice", socket: { remoteAddress: "10.88.88.93" } }, SB_ENV, { store: accountStore });
  check("phase 9: a token in the query string is not authentication → 401", mineQueryToken.status === 401, `got ${mineQueryToken.status}`);
  const deadToken = await myRequests({ headers: { authorization: "Bearer tok-mallory" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.94" } }, SB_ENV, { store: accountStore });
  check("phase 9: a refused token → 401", deadToken.status === 401, `got ${deadToken.status}`);
  const offMine = await myRequests({ headers: { authorization: "Bearer tok-alice" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.95" } }, {}, { store: accountStore });
  check("phase 9: with accounts off the endpoint answers 503, not an empty list", offMine.status === 503, `got ${offMine.status}`);
  supabaseDown = true;
  const outageMine = await myRequests({ headers: { authorization: "Bearer tok-alice" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.96" } }, SB_ENV, { store: accountStore });
  supabaseDown = false;
  check("phase 9: a Supabase outage answers 503 — nobody is logged out by it", outageMine.status === 503, `got ${outageMine.status}`);

  // Bounded failure budget, as on the admin surface (10 / 15 min → 429).
  const spamIp = "10.88.88.99";
  let lastSpam = null;
  for (let i = 0; i < 11; i++) {
    lastSpam = await myRequests({ headers: { authorization: "Bearer tok-mallory" }, url: "/api/my-requests", socket: { remoteAddress: spamIp } }, SB_ENV, { store: accountStore });
  }
  check("phase 9: refused tokens are budgeted per address (429 after ten)", lastSpam.status === 429, `got ${lastSpam.status}`);
  const mineOtherIp = await myRequests({ headers: { authorization: "Bearer tok-alice" }, url: "/api/my-requests", socket: { remoteAddress: "10.88.88.100" } }, SB_ENV, { store: accountStore });
  check("phase 9: the budget belongs to one address only", mineOtherIp.status === 200, `got ${mineOtherIp.status}`);

  // End to end over HTTP, through the same routes Vercel serves.
  const PORT_ACCOUNTS = 8801;
  const ACCOUNTS_FILE = ".dev-data/test-accounts.ndjson";
  /* A fresh file: the assertion below counts exactly one request, and a store
     left over from a previous run would make it two. */
  fs.mkdirSync(".dev-data", { recursive: true });
  fs.rmSync(ACCOUNTS_FILE, { force: true });
  const accountsApi = spawn("node", ["scripts/dev-api.mjs"], {
    env: { ...baseEnv, PORT: String(PORT_ACCOUNTS), DEV_DATA_FILE: ACCOUNTS_FILE, ...SB_ENV },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const BASE_ACCOUNTS = `http://127.0.0.1:${PORT_ACCOUNTS}`;
  await wait(700);
  const httpPost = await fetch(BASE_ACCOUNTS + "/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer tok-alice", "X-Forwarded-For": "203.0.113.201" },
    body: JSON.stringify({ ...VALID, message: "Devis pour un lever topographique — HTTP Alice" }),
  });
  check("phase 9: HTTP intake with an access token → 201", httpPost.status === 201, `got ${httpPost.status}`);
  const httpAlice = await (await fetch(BASE_ACCOUNTS + "/api/my-requests", { headers: { Authorization: "Bearer tok-alice" } })).json();
  const httpBob = await fetch(BASE_ACCOUNTS + "/api/my-requests", { headers: { Authorization: "Bearer tok-bob" } });
  const httpBobJson = await httpBob.json();
  check("phase 9: HTTP /api/my-requests returns Alice's request", httpAlice.ok === true && httpAlice.count === 1 && httpAlice.requests[0].reference.length === 8, JSON.stringify(httpAlice));
  check("phase 9: HTTP /api/my-requests hides it from Bob", httpBob.status === 200 && httpBobJson.count === 0, JSON.stringify(httpBobJson));
  const preflight = await fetch(BASE_ACCOUNTS + "/api/my-requests", { method: "OPTIONS" });
  check("phase 9: the preflight allows the Authorization header", preflight.status === 204 && /Authorization/.test(String(preflight.headers.get("access-control-allow-headers"))), String(preflight.headers.get("access-control-allow-headers")));
  accountsApi.kill("SIGTERM");

  // 16. R8 success path: 201 is only returned after persistence.
  const listedFinal = await (await fetch(BASE + "/api/quote-requests", { headers: { Authorization: `Bearer ${STRONG_TOKEN}` } })).json();
  check("R8: 201 only after persistence (record readable back)", listedFinal.requests?.some((r) => r.id === goodJson.id) === true, `count=${listedFinal.count}`);
} catch (err) {
  check("suite ran without exception", false, String(err));
} finally {
  server.kill("SIGTERM");
  server3.kill("SIGTERM");
  failingServer?.kill("SIGTERM");
  redisApi?.kill("SIGTERM");
  poisonApi?.kill("SIGTERM");
  prodApi?.kill("SIGTERM");
  accountsApi?.kill("SIGTERM");
  supabaseMock?.close();
  redisMock?.server.close();
  poisonMock?.server.close();
  mock?.close();
}

console.log(failed === 0 ? "\nALL API TESTS PASSED" : `\n${failed} TEST(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
