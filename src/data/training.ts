/**
 * FEL DRONE — the training catalogue (phase 8).
 *
 * **The catalogue is empty and the capability is off**: the owner answered "non"
 * to FORMATION in section 0, so `/formation` is not published, `mainNav()` does
 * not offer it, and the intent tile "Me former" does not appear. The page and the
 * assistant are built anyway, because switching the capability on and filling
 * this file is all that stands between the two.
 *
 * The commented example below is the shape the owner described — the complete
 * course, the accelerated one, five technical specialisations and three modules —
 * with every field left null. A null removes the line it belongs to: no hours
 * means no hours row, no price means no price row, no programme means no PDF
 * link, and a course with nothing but a name is still a course (the name is the
 * one thing the dictionary supplies).
 *
 * Filling it is data entry, not code:
 *  1. uncomment (or retype) the entries you have real values for;
 *  2. put the course copy — name, tagline, programme lines — in
 *     `dict.training.courses[id]` in the three dictionaries;
 *  3. switch `FORMATION` to true in `src/data/features.ts`.
 *
 * Nothing here claims a certification, a diploma, a funding scheme or help with
 * the regulatory authorisations: the site describes the framework on
 * `/reglementation` and does not replace the steps to take with the authorities.
 */
import { FEATURES } from "./features";

/** Where the session happens — the same closed list the API validates. */
export type TrainingMode = "centre" | "site";

export type TrainingCourse = {
  /** URL fragment and key of `dict.training.courses`. */
  id: string;
  /** Canonical French name, sent to the API in the `training` field. */
  label: string;
  /** Hours at distance; null = not supplied, no row. */
  remoteHours: number | null;
  /** Hours on site; null = not supplied, no row. */
  onsiteHours: number | null;
  /** Available places; null = not supplied, no row. */
  seats: number | null;
  /** Keys of `dict.training.prerequisites` — or free strings supplied by the owner. */
  prerequisites: string[];
  /** Price in dinars; null = not supplied, no row, no "sur devis" figure. */
  price: number | null;
  /** Programme document, only if it really exists and is reachable. */
  programPdf: string | null;
  /** "Les petits plus" — keys of `dict.training.extras`. */
  extras: string[];
};

/* ------------------------------------------------------------------ */
/* The catalogue — empty                                               */
/* ------------------------------------------------------------------ */

export const TRAININGS: TrainingCourse[] = [];

/*
 * EXAMPLE (commented on purpose — uncomment only with the owner's values)
 *
 * export const TRAININGS: TrainingCourse[] = [
 *   {
 *     id: "complete",
 *     label: "Formation complète",
 *     remoteHours: null,      // heures à distance
 *     onsiteHours: null,      // heures en présentiel
 *     seats: null,            // places
 *     prerequisites: [],      // ex. ["Aucun"] — libellés dans le dictionnaire
 *     price: null,            // dinars
 *     programPdf: null,       // "/brand/programme-formation-complete.pdf"
 *     extras: [],             // clés de dict.training.extras
 *   },
 *   { id: "acceleree", label: "Formation accélérée", remoteHours: null, onsiteHours: null,
 *     seats: null, prerequisites: [], price: null, programPdf: null, extras: [] },
 *   // Spécialisations techniques
 *   { id: "specialisation-photogrammetrie", label: "Spécialisation technique — photogrammétrie",
 *     remoteHours: null, onsiteHours: null, seats: null, prerequisites: [], price: null,
 *     programPdf: null, extras: [] },
 *   { id: "specialisation-thermographie", label: "Spécialisation technique — thermographie",
 *     remoteHours: null, onsiteHours: null, seats: null, prerequisites: [], price: null,
 *     programPdf: null, extras: [] },
 *   { id: "specialisation-multispectral", label: "Spécialisation technique — cartographie multispectrale",
 *     remoteHours: null, onsiteHours: null, seats: null, prerequisites: [], price: null,
 *     programPdf: null, extras: [] },
 *   { id: "specialisation-epandage", label: "Spécialisation technique — épandage agricole",
 *     remoteHours: null, onsiteHours: null, seats: null, prerequisites: [], price: null,
 *     programPdf: null, extras: [] },
 *   { id: "specialisation-surveillance", label: "Spécialisation technique — surveillance",
 *     remoteHours: null, onsiteHours: null, seats: null, prerequisites: [], price: null,
 *     programPdf: null, extras: [] },
 *   // Modules
 *   { id: "module-cadreur", label: "Module Cadreur", remoteHours: null, onsiteHours: null,
 *     seats: null, prerequisites: [], price: null, programPdf: null, extras: [] },
 *   { id: "module-photogrammetrie", label: "Module Photogrammétrie", remoteHours: null,
 *     onsiteHours: null, seats: null, prerequisites: [], price: null, programPdf: null, extras: [] },
 *   { id: "module-thermographie", label: "Module Thermographie", remoteHours: null,
 *     onsiteHours: null, seats: null, prerequisites: [], price: null, programPdf: null, extras: [] },
 * ];
 */

/* ------------------------------------------------------------------ */
/* Bands that need their own data                                      */
/* ------------------------------------------------------------------ */

/** Funding — a body of text only when the owner states one. */
export const TRAINING_FUNDING: string | null = null;

/** Cities where a session can take place; empty = no city band. */
export const TRAINING_CITIES: string[] = [];

/**
 * "Infos pratiques" — the ids of the questions to ask, in order. The wording
 * (question and answer) lives in `dict.training.faq[id]`, so an id listed here
 * without copy is skipped rather than printed empty.
 */
export const TRAINING_FAQ: string[] = [];

/** Customer reviews and client logos for the training page — none supplied. */
export const TRAINING_REVIEWS: { author: string; text: string }[] = [];
export const TRAINING_LOGOS: { name: string; src: string; alt: string }[] = [];

/**
 * Help with the regulatory authorisations is NOT offered: the owner has not
 * confirmed it. This flag exists so the page can never claim it by accident —
 * set it to true only with an explicit confirmation, and the sentence appears.
 */
export const AUTHORISATION_HELP_CONFIRMED = false;

/* ------------------------------------------------------------------ */
/* Derivations                                                         */
/* ------------------------------------------------------------------ */

/** The route is published only while the capability is on. */
export const isTrainingPublished = (): boolean => FEATURES.FORMATION;

/** The courses `/formation` may list. */
export const publishedTrainings = (): TrainingCourse[] => TRAININGS;

/** A course by id, or null. */
export const trainingById = (id: string): TrainingCourse | null =>
  TRAININGS.find((course) => course.id === id) ?? null;

/** Canonical labels for the assistant's course selector. */
export const trainingOptions = (): { id: string; label: string }[] =>
  TRAININGS.map((course) => ({ id: course.id, label: course.label }));

/** Headcounts the assistant offers — the closed list the owner named. */
export const HEADCOUNTS = ["1", "2", "3", "3+"] as const;
export type Headcount = (typeof HEADCOUNTS)[number];

/** Start windows the assistant offers. */
export const STARTS = ["tot", "mois", "semaine"] as const;
export type StartWindow = (typeof STARTS)[number];

/**
 * Canonical French labels, sent to `POST /api/quote` in the free-text fields
 * whatever the interface language — the register has to stay triageable. The
 * interface itself translates through `dict.training.assistant`.
 */
export const API_HEADCOUNT_FR: Record<Headcount, string> = {
  "1": "1 stagiaire",
  "2": "2 stagiaires",
  "3": "3 stagiaires",
  "3+": "3 stagiaires ou plus",
};
export const API_START_FR: Record<StartWindow, string> = {
  tot: "Au plus tôt",
  mois: "Dans les prochains mois",
  semaine: "Une semaine précise",
};
export const API_MODE_FR: Record<TrainingMode, string> = {
  centre: "Au centre",
  site: "Sur site",
};

/** True once the training page has a course to show. */
export const hasTrainings = (): boolean => TRAININGS.length > 0;
