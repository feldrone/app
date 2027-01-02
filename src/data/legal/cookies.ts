/**
 * FEL DRONE — what the browser really keeps (phase 10, `/cookies`).
 *
 * This is not a policy written to sound reassuring: it is an inventory, checked
 * against the code. Every entry below names a key that a file in `src/` actually
 * reads and writes, with the place that does it, so the page can be re-verified
 * by searching the repository. Nothing else is stored — the site sets no cookie
 * of its own, loads no analytics, no advertising tag and no social widget.
 *
 * The inventory is data rather than prose for one reason: a key that stops being
 * used must disappear from the page, and a key that is added must appear. The
 * purpose of each entry is translated through `dict.legal.storage[id]`; the key
 * name and its scope are facts and stay as they are.
 */

export type StorageScope = "localStorage" | "sessionStorage";

export type StorageEntry = {
  /** Key of `dict.legal.storage` — the purpose, in three languages. */
  id: string;
  /** The exact key the browser stores. */
  key: string;
  scope: StorageScope;
  /** Where it is used, so the entry can be checked against the code. */
  source: string;
  /** True only while the entry can exist at all — the account session needs the
   *  Supabase variables, the admin token needs the private register. */
  conditional?: boolean;
};

/**
 * Every key the site stores, in the order the page lists them.
 *
 * `localStorage` survives a closed tab (the account session);
 * `sessionStorage` disappears with it (the chosen language, a form draft, a closed
 * announcement, the address to return to).
 */
export const STORAGE_ENTRIES: StorageEntry[] = [
  {
    id: "locale",
    key: "fel-drone:locale",
    scope: "sessionStorage",
    source: "src/i18n/index.tsx",
  },
  {
    id: "session",
    key: "feldrone:session",
    scope: "localStorage",
    source: "src/lib/supabase.ts",
    /* Exists only with the Supabase variables — see `src/lib/accounts.ts`. */
    conditional: true,
  },
  {
    id: "wizardDraft",
    key: "fel-drone:wizard-draft",
    scope: "sessionStorage",
    source: "src/components/ProjectWizard.tsx",
  },
  {
    id: "announcement",
    key: "fel-drone:announcement-closed",
    scope: "sessionStorage",
    source: "src/components/AnnouncementBanner.tsx",
  },
  {
    id: "pendingService",
    key: "fel-drone:pending-service",
    scope: "sessionStorage",
    source: "src/utils/quote.ts",
  },
  {
    id: "redirect",
    key: "fel-drone:redirect",
    scope: "sessionStorage",
    source: "src/router/index.tsx",
  },
  {
    id: "adminToken",
    key: "fel-drone:admin-token",
    scope: "sessionStorage",
    source: "src/pages/AdminPage.tsx",
  },
];

/** What the page shows: the unconditional entries, plus the conditional ones
 *  that can exist in this build. */
export const publishedStorageEntries = (accountsEnabled: boolean): StorageEntry[] =>
  STORAGE_ENTRIES.filter((entry) => !entry.conditional || (entry.conditional && accountsEnabled));

/**
 * Third parties the browser talks to when a page loads. Stated because they are
 * real requests, not because they track anyone: the illustration photographs are
 * served by a CDN, and the fonts by Google. Neither receives a form value, and
 * no identifier of the visitor is added to those URLs.
 */
export type ThirdParty = { id: string; host: string };

export const THIRD_PARTIES: ThirdParty[] = [
  { id: "images", host: "images.pexels.com" },
  { id: "fonts", host: "fonts.googleapis.com / fonts.gstatic.com" },
];

/** The site sets no cookie: there is no banner to show, and none is rendered. */
export const USES_COOKIES = false;

/** No analytics, no advertising, no social widget is loaded anywhere. */
export const USES_TRACKERS = false;
