import type { QueryParams } from "@peppermint/admin";

/**
 * One applicant's journeys, newest first, as one shared cache entry: the
 * workspace's journey rail, its next-action rules and its files tab all read
 * this exact list, so opening the applicant fetches it once.
 */
export function applicantJourneysListParams(applicantId: string): QueryParams {
  return {
    page: 1,
    pageSize: 50,
    search: "",
    sort: [],
    filters: { applicant: applicantId },
  };
}

/** Stages a journey cannot leave by working on it (Reopen aside). */
export const TERMINAL_JOURNEY_STAGES: ReadonlySet<string> = new Set([
  "completed",
  "closed",
  "deferred",
]);

/** Stages shown below the "Ended" divider. A deferred journey is still listed above. */
export const ENDED_JOURNEY_STAGES: ReadonlySet<string> = new Set([
  "completed",
  "closed",
]);
