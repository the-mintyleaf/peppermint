import type { QueryParams } from "@peppermint/admin";

/**
 * Every checklist this applicant has, across journeys — the list endpoint's
 * `applicant` filter matches *through the journey*
 * (`docs/backend/checklists/INTEGRATION.md` §3). One cache entry shared by the
 * applicant workspace (journey rail, next actions) and the applicant journey
 * drawer.
 *
 * No `status` filter: archived rows come back too, so callers that mean "the
 * live one" keep `status === "active"` themselves.
 */
export function applicantWorklistListParams(applicantId: string): QueryParams {
  return {
    page: 1,
    pageSize: 50,
    search: "",
    sort: [],
    filters: { applicant: applicantId },
  };
}

/**
 * Templates that can be applied right now. Applying requires `active`
 * (`CHECKLISTS_TEMPLATE_NOT_ACTIVE`), so pickers only ever offer these. Shared
 * so every picker reads one cache entry.
 */
export const ACTIVE_TEMPLATES_PARAMS: QueryParams = {
  page: 1,
  pageSize: 100,
  search: "",
  sort: [],
  filters: { status: "active" },
};
