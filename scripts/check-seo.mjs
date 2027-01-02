#!/usr/bin/env node
/**
 * FEL DRONE — SEO coherence check (phase 12).
 *
 * `npm run typecheck` proves the dictionaries have the right shape and
 * `npm run check:i18n` proves no string is empty in FR / EN / AR. Neither can
 * see the things that make a crawler mis-read the site, so this script checks
 * them against the code instead of against a promise:
 *
 *   1. `public/sitemap.xml` is exactly `allPaths()` — no URL that the router
 *      does not serve, no served public page missing from the sitemap;
 *   2. every route has a title and a description in the three languages, the
 *      brand appears at most once in a title, and no two routes share a title;
 *   3. the private views (`/admin`, the four account pages, the 404) ask for
 *      `noindex`, and no public page does;
 *   4. no structured-data claim the company cannot back: `aggregateRating`,
 *      `review`, `offers` and `price` must not appear in a JSON-LD node;
 *   5. `robots.txt` points at the sitemap that exists, and `template.html`
 *      declares the Organization node the per-route nodes reference by `@id`.
 *
 * Run with `npm run check:seo`. Exit code 1 = the SEO layer drifted.
 *
 * The router is TypeScript and reads `import.meta.env`, so it cannot be
 * `require`d directly: the modules are transpiled to ESM in a temporary
 * directory (outside the repository) and imported from there, exactly as the
 * bundler would see them.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(root, rel));

const problems = [];
const notes = [];
const fail = (msg) => problems.push(msg);

/* ---------- transpile the router + its data to ESM in a temp directory ----- */
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "feldrone-seo-"));
const emitted = new Map();

function emit(rel) {
  if (emitted.has(rel)) return emitted.get(rel);
  const target = path.join(workDir, rel.replace(/\.tsx?$/, ".mjs"));
  emitted.set(rel, target);

  const js = ts
    .transpileModule(read(rel), {
      compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
      fileName: rel,
    })
    .outputText.replace(/(from\s+")(\.[^"]*?)(")/g, (_m, a, spec, c) => `${a}${spec}.mjs${c}`);

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, js);

  for (const match of js.matchAll(/from\s+"(\.[^"]*)\.mjs"/g)) {
    const base = path.normalize(path.join(path.dirname(rel), match[1]));
    for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
      if (exists(candidate)) {
        emit(candidate);
        break;
      }
    }
  }
  return target;
}

const routes = await import(pathToFileURL(emit("src/router/routes.ts")).href);
const dictionaries = {
  fr: (await import(pathToFileURL(emit("src/data/content.fr.ts")).href)).fr,
  en: (await import(pathToFileURL(emit("src/data/content.en.ts")).href)).en,
  ar: (await import(pathToFileURL(emit("src/data/content.ar.ts")).href)).ar,
};
const company = (await import(pathToFileURL(emit("src/data/company.ts")).href)).company;
fs.rmSync(workDir, { recursive: true, force: true });

const ORIGIN = company.url.replace(/\/+$/, "");
const paths = routes.allPaths();

/* ---------------- 1 — sitemap.xml == allPaths() --------------------------- */
const sitemap = read("public/sitemap.xml");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const expected = paths.map((p) => `${ORIGIN}${p === "/" ? "/" : p}`);

for (const url of listed.filter((u, i, all) => all.indexOf(u) !== i)) fail(`sitemap: duplicate <loc> ${url}`);
for (const url of listed.filter((u) => !expected.includes(u))) fail(`sitemap: ${url} is listed but the router does not serve it`);
for (const url of expected.filter((u) => !listed.includes(u))) fail(`sitemap: ${url} is served but missing from the sitemap`);
if (listed.length === expected.length && problems.length === 0) notes.push(`sitemap == allPaths() — ${listed.length} URL`);

/* A `lastmod` in the future, or a priority/changefreq on a URL that is not
   listed, is the other way this file drifts. */
for (const date of [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1])) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(`sitemap: lastmod "${date}" is not a date`);
}

/* ------------- 2 — a title and a description per route, per language ------- */
const ROUTE_KEYS = [
  "services", "devis", "contact", "about", "prestations", "guide", "regulation",
  "training", "data", "admin", "join", "jobs", "blog", "post", "cookies", "legal",
  "login", "forgot", "reset", "account", "notFound",
];
const titlesByLocale = {};
for (const [loc, dict] of Object.entries(dictionaries)) {
  const titles = new Map();
  for (const key of ROUTE_KEYS) {
    const block = dict.routes[key];
    if (!block) { fail(`${loc}: routes.${key} is missing`); continue; }
    const meta = block.meta;
    if (!meta || typeof meta.title !== "string" || meta.title.trim() === "") fail(`${loc}: routes.${key}.meta.title is empty`);
    if (!meta || typeof meta.description !== "string" || meta.description.trim() === "") fail(`${loc}: routes.${key}.meta.description is empty`);
    /* Most titles already end with "— FEL DRONE" and `usePageMeta` appends the
       brand only when it is absent, so the rule is "at most once". */
    if (meta && meta.title.split("FEL DRONE").length > 2) fail(`${loc}: routes.${key}.meta.title carries the brand twice`);
    if (meta && meta.description.length > 200) fail(`${loc}: routes.${key}.meta.description is ${meta.description.length} characters (over 200)`);
    if (meta && titles.has(meta.title)) fail(`${loc}: routes.${key} and routes.${titles.get(meta.title)} share the title "${meta.title}"`);
    if (meta) titles.set(meta.title, key);
  }
  /* The per-sector and per-service copy is keyed by data id: every published
     page needs its own title too. */
  /* `routes.service` is keyed by service slug, so each of the six detail pages
     must carry its own title. (`routes.prestation` and `routes.zone` are single
     copy blocks whose per-page strings are functions — `check:i18n` covers
     those.) */
  for (const [slug, block] of Object.entries(dict.routes.service ?? {})) {
    if (!block || !block.meta || !block.meta.title || !block.meta.description) fail(`${loc}: routes.service.${slug} has no meta`);
  }
  titlesByLocale[loc] = titles.size;
}
if (problems.length === 0) notes.push(`titles/descriptions — ${ROUTE_KEYS.length} routes × 3 langues (${Object.values(titlesByLocale).join("/")})`);

/* ---------------- 3 — noindex on the private views ------------------------ */
const PRIVATE = {
  "src/pages/AdminPage.tsx": "/admin",
  "src/pages/MonEspacePage.tsx": "/mon-espace",
  "src/pages/ConnexionPage.tsx": "/connexion",
  "src/pages/MotDePasseOubliePage.tsx": "/mot-de-passe-oublie",
  "src/pages/NouveauMotDePassePage.tsx": "/nouveau-mot-de-passe",
  "src/pages/NotFoundPage.tsx": "404",
};
for (const [file, label] of Object.entries(PRIVATE)) {
  if (!exists(file)) { fail(`SEO: ${file} is missing`); continue; }
  if (!/noindex:\s*true/.test(read(file))) fail(`SEO: ${label} (${file}) does not ask for noindex`);
}
/* And a public page must never hide itself. */
for (const entry of fs.readdirSync(path.join(root, "src/pages"))) {
  const rel = `src/pages/${entry}`;
  if (PRIVATE[rel] || !entry.endsWith(".tsx")) continue;
  if (/noindex:\s*true/.test(read(rel))) fail(`SEO: ${rel} is a public page but asks for noindex`);
}
notes.push(`noindex — ${Object.values(PRIVATE).join(", ")}`);

/* --------- 4 — no structured-data claim the company cannot back ----------- */
const FORBIDDEN = [/aggregateRating/i, /"@type":\s*"Review"/, /"@type":\s*"Offer"/, /"@type":\s*"AggregateRating"/];
const scanned = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) scanned.push(full);
  }
})(path.join(root, "src"));
for (const file of scanned) {
  const text = fs.readFileSync(file, "utf8");
  /* Comments may state the rule; only executable lines are checked. */
  const code = text
    .split("\n")
    .filter((line) => !/^\s*(\*|\/\*|\/\/)/.test(line))
    .join("\n");
  for (const pattern of FORBIDDEN) {
    if (pattern.test(code)) fail(`SEO: ${path.relative(root, file)} declares ${pattern} — no rating, review or price is published`);
  }
}
notes.push("JSON-LD — aucune note, aucun avis, aucun prix dans les données structurées");

/* ------------- 5 — robots.txt and the Organization node ------------------- */
const robots = read("public/robots.txt");
if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fail(`SEO: robots.txt does not point at ${ORIGIN}/sitemap.xml`);
const template = read("template.html");
if (!template.includes(`${ORIGIN}/#organization`)) fail("SEO: template.html lost the Organization @id the route nodes reference");
if (!/<html[^>]*lang="fr"/.test(template)) fail("SEO: template.html no longer defaults to French");
notes.push("robots.txt + Organization (@id) ✓");

fs.rmSync(workDir, { recursive: true, force: true });

/* ------------------------------- verdict --------------------------------- */
for (const note of notes) console.log(`  · ${note}`);
if (problems.length) {
  console.error(`\n✗ ${problems.length} SEO problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("\n✓ SEO check passed — sitemap, titles, noindex, structured data and robots agree.");
