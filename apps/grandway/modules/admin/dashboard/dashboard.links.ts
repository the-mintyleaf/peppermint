/**
 * Every page a dashboard card links to. Always the module's PLAIN list — never
 * a `?status=`/`?stage=` seed, because this app's table shells let
 * `forceFilters` win over a column filter, so a seeded filter would lock the
 * control instead of pre-filling it (`apps/grandway/docs/AI.md`).
 */
export const DASHBOARD_LINKS = {
  leads: "/admin/lead-management",
  applicants: "/admin/applicants",
  newApplicant: "/admin/applicants/new",
  journeys: "/admin/applicant-journeys",
  offers: "/admin/offers",
  checklists: "/admin/checklists",
  fileReview: "/admin/files/review",
  clients: "/admin/clients",
} as const;
