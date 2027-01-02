/**
 * FEL DRONE — job offers (phase 10, `/recrutement`).
 *
 * **No offer is invented.** The list is empty, so the page shows no offer card,
 * no salary, no contract type and no deadline — it explains that nothing is open
 * and keeps the spontaneous application, which is a real path and needs no data
 * (`POST /api/quote`, `type: "job"`).
 *
 * The commented example is the shape an offer takes when the owner supplies one.
 * A field left null removes its line: no contract type means no contract-type
 * row, no closing date means no deadline, and an offer with only a title is
 * still an offer.
 */

export type Job = {
  /** URL fragment and key of `dict.jobs.offers[id]`. */
  id: string;
  /** Canonical French title, sent to the API in the `prestation` field. */
  label: string;
  /** "cdi" | "cdd" | "stage" | "freelance" — or null when not stated. */
  contract: "cdi" | "cdd" | "stage" | "freelance" | null;
  /** City of the post; null = not stated (never guessed from the seat). */
  city: string | null;
  /** Closing date, ISO; null = no deadline shown. */
  closingDate: string | null;
  /** Keys of `dict.jobs.tasks` — the owner's own wording, translated. */
  tasks: string[];
  /** Keys of `dict.jobs.requirements`. */
  requirements: string[];
  /** E-mail the application should reach; null = the site's form only. */
  email: string | null;
};

/* ------------------------------------------------------------------ */
/* The offers — none open                                              */
/* ------------------------------------------------------------------ */

export const JOBS: Job[] = [];

/*
 * EXAMPLE (commented on purpose — uncomment only with the owner's offer)
 *
 * export const JOBS: Job[] = [
 *   {
 *     id: "pilote-topographe",
 *     label: "Pilote drone topographe",
 *     contract: "cdd",            // cdi | cdd | stage | freelance | null
 *     city: "El Tarf",            // null = non précisé
 *     closingDate: null,          // "2027-02-28" = date limite affichée
 *     tasks: ["acquisitions", "traitement"],   // clés de dict.jobs.tasks
 *     requirements: ["certificat"],            // clés de dict.jobs.requirements
 *     email: null,                // une adresse dédiée, ou le formulaire seul
 *   },
 * ];
 */

/* ------------------------------------------------------------------ */
/* Derivations                                                         */
/* ------------------------------------------------------------------ */

/** The offers `/recrutement` may list. */
export const publishedJobs = (): Job[] => JOBS;

/** One offer by id, or null. */
export const jobById = (id: string): Job | null => JOBS.find((job) => job.id === id) ?? null;

/** True once an offer exists — the page says which of the two it is showing. */
export const hasJobs = (): boolean => JOBS.length > 0;

/** The spontaneous application is always open: it needs no data, and the API
 *  already accepts it (`type: "job"`, message of 15 characters minimum). */
export const SPONTANEOUS_APPLICATION_OPEN = true;
