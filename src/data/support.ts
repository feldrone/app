/**
 * FEL DRONE — support topics (phase 5).
 *
 * `/support` asks two things before the message: what the request concerns
 * (prestation, rental, training) and which topic it is. Both lists come from
 * here, so the page can never offer a topic the company does not handle.
 *
 * Gating follows section 0, exactly like every other capability:
 *  · "Prestation" is always offered — it is what the company does;
 *  · "Location" only while LOCATION is answered "oui";
 *  · "Formation" only while FORMATION is answered "oui" — it is "non" today, so
 *    the concern and its eight topics are built and invisible.
 *
 * `apiValue` is the canonical French label sent to `POST /api/quote` in the
 * existing free-text `prestation` field (no API change, no new column): the
 * register and the notification e-mail show "Location — Casse ou remplacement"
 * whatever language the visitor wrote in.
 */
import { FEATURES } from "./features";

export type SupportConcernId = "prestation" | "location" | "formation";

export type SupportTopic = {
  /** Key of `dict.support.topics[concern]`. */
  id: string;
  /** Canonical French label, sent in the `prestation` field. */
  apiValue: string;
};

export type SupportConcern = {
  id: SupportConcernId;
  /** Key of `dict.support.concerns`. */
  apiValue: string;
  topics: SupportTopic[];
};

export const SUPPORT_CONCERNS: SupportConcern[] = [
  {
    id: "prestation",
    apiValue: "Prestation",
    topics: [
      { id: "date-mission", apiValue: "Changer la date de mission" },
      { id: "livrable", apiValue: "Modifier un livrable" },
      { id: "reseau-pilotes", apiValue: "Rejoindre le réseau de pilotes" },
      { id: "autre", apiValue: "Autre" },
    ],
  },
  {
    id: "location",
    apiValue: "Location",
    topics: [
      { id: "accessoire", apiValue: "Ajouter un accessoire ou un drone" },
      { id: "casse", apiValue: "Casse ou remplacement" },
      { id: "modifier-location", apiValue: "Modifier ma location" },
      { id: "autre", apiValue: "Autre" },
    ],
  },
  {
    id: "formation",
    apiValue: "Formation",
    topics: [
      { id: "cours-en-ligne", apiValue: "Accès aux cours en ligne" },
      { id: "changer-dates", apiValue: "Changer les dates" },
      { id: "rappel-instructeur", apiValue: "Être rappelé par un instructeur" },
      { id: "attestation", apiValue: "Attestation manquante" },
      { id: "financement", apiValue: "Documents de financement" },
      { id: "aide-mission", apiValue: "Aide sur une mission" },
      { id: "devenir-instructeur", apiValue: "Devenir instructeur" },
      { id: "autre", apiValue: "Autre" },
    ],
  },
];

/** Capability switch per concern — "prestation" needs none. */
const CONCERN_ACTIVE: Record<SupportConcernId, boolean> = {
  prestation: true,
  location: FEATURES.LOCATION,
  formation: FEATURES.FORMATION,
};

/** The concerns `/support` may offer today, with their topics. */
export const visibleSupportConcerns = (): SupportConcern[] =>
  SUPPORT_CONCERNS.filter((concern) => CONCERN_ACTIVE[concern.id]);

/** `true` while the concern is offered (used by the page's default selection). */
export const isConcernVisible = (id: SupportConcernId): boolean => CONCERN_ACTIVE[id];

/** Canonical label pair sent to the API: "Location — Casse ou remplacement". */
export const supportApiValue = (concern: SupportConcern, topicId: string): string => {
  const topic = concern.topics.find((entry) => entry.id === topicId);
  return topic ? `${concern.apiValue} — ${topic.apiValue}` : concern.apiValue;
};
