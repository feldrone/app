/**
 * FEL DRONE — i18n runtime (V11).
 *
 * Deliberately tiny and dependency-free: a React context holding the active
 * locale, its dictionary and its writing direction. No i18n library, no
 * framework migration — the site stays a single Vite/React bundle. V12 added
 * real routes around it (`src/router`), and every route renders in all three
 * languages; the section anchors still work as well.
 *
 * Applied to the document:
 *   <html lang="…" dir="…" data-locale="…">  — so RTL is real, and CSS can
 *   target the writing direction without duplicating components.
 *   (The document title belongs to the SEO layer — `src/router/seo.ts` — which
 *   sets it per route: one owner, no race between locale and page.)
 *
 * Every visit opens in French; a language picked with the switcher is kept
 * in sessionStorage for the rest of the visit only.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fr } from "../data/content.fr";
import { en } from "../data/content.en";
import { ar } from "../data/content.ar";
import { LOCALES, type Dictionary, type Direction, type Locale } from "./types";

export { LOCALES, LOCALE_NAMES, LOCALE_SHORT, LOCALE_HTML_LANG } from "./types";
export type { Dictionary, Locale, Direction };

const DICTIONARIES: Record<Locale, Dictionary> = { fr, en, ar };
const STORAGE_KEY = "fel-drone:locale";

export function dictionaryFor(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * French on every new visit (owner, 2027-01-01): the browser language is no
 * longer used. A language chosen with the switcher holds for the rest of the
 * visit (sessionStorage, so page changes and reloads keep it) and is dropped
 * when the tab is closed: the next visit opens in French again.
 */
function detectLocale(): Locale {
  try {
    // Older builds stored the choice (or a browser guess) for good: forget it.
    window.localStorage.removeItem(STORAGE_KEY);
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* storage unavailable (private mode): French */
  }
  return "fr";
}

type I18nValue = {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  setLocale: (locale: Locale) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Push the locale onto <html> (pre-paint).
 *
 * The document TITLE is deliberately not set here: V12 gives every route its
 * own head copy through `usePageMeta`, and a parent layout effect runs after
 * its children — setting the title here would overwrite the page's own.
 */
function applyDocument(locale: Locale, dict: Dictionary) {
  const root = document.documentElement;
  root.lang = dict.locale.htmlLang;
  root.dir = dict.locale.dir;
  root.dataset.locale = locale;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectLocale());
  const dict = DICTIONARIES[locale];

  // useLayoutEffect: the very first paint is already in the right language and
  // direction — no LTR flash before Arabic, no French flash before English.
  useLayoutEffect(() => {
    applyDocument(locale, dict);
  }, [locale, dict]);

  useEffect(() => {
    // Remember the language for the rest of this visit only.
    try {
      window.sessionStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* storage unavailable — the session simply does not remember */
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState((current) => (current === next ? current : next));
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ locale, dir: dict.locale.dir, dict, setLocale }),
    [locale, dict, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within <I18nProvider>");
  return ctx;
}

/** Shorthand for components that only need the copy. */
export function useDict(): Dictionary {
  return useI18n().dict;
}
