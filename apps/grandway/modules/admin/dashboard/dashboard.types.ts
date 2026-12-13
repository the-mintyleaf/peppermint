// DTOs for the two dashboard sections this page reads (`/api/v1/dashboard/`),
// field-for-field from `docs/backend/dashboard/INTEGRATION.md` §4. The contract
// has six more sections (today/blockers/workload/conversion/outcomes/activity);
// their shapes are in that document and are added here only when a card needs
// them.
//
// This module owns no enum — every stage/status key below is owned by another
// app. Labels and colours are imported from the owning module, never redefined.

export type LeadStageKey =
  | "new"
  | "contact_attempted"
  | "contacted"
  | "counselling"
  | "follow_up"
  | "ready_for_conversion"
  | "converted"
  | "lost";
export type ApplicantStatusKey = "active" | "dormant" | "archived";
export type JourneyStageKey =
  | "planning"
  | "profile_building"
  | "shortlisting"
  | "applying"
  | "offer_stage"
  | "visa_stage"
  | "completed"
  | "closed"
  | "deferred";
export type OfferStatusKey =
  | "draft"
  | "issued"
  | "accepted"
  | "rejected"
  | "withdrawn"
  | "deferred"
  | "expired";
export type ChecklistStatusKey = "draft" | "active" | "completed" | "archived";
export type DocumentStatusKey = "draft" | "ready" | "archived";
export type FileVerificationStatusKey = "pending" | "verified" | "rejected";

export interface DashboardSummary {
  alerts: {
    overdue_checklist_items: number;
    due_soon_checklist_items: number;
    blocked_checklist_items: number;
    offers_awaiting_response: number;
    files_awaiting_verification: number;
    rejected_files: number;
    stale_leads: number;
    journeys_without_a_checklist: number;
  };
  volumes: {
    leads_total: number;
    applicants_active: number;
    journeys_total: number;
  };
  due_within_days: number;
}

/** Count maps are zero-filled — every key is always present. */
export interface DashboardPipeline {
  leads_by_stage: Record<LeadStageKey, number>;
  applicants_by_status: Record<ApplicantStatusKey, number>;
  journeys_by_stage: Record<JourneyStageKey, number>;
  offers_by_status: Record<OfferStatusKey, number>;
  checklists_by_status: Record<ChecklistStatusKey, number>;
  documents_by_status: Record<DocumentStatusKey, number>;
  files_by_verification: Record<FileVerificationStatusKey, number>;
  /** Always `false` — a labelling flag, not a real filter. */
  documents_by_status_is_country_filtered: boolean;
}

/** The two filters the header exposes; both live in the URL. */
export interface DashboardFilters {
  /** `YYYY/YY` (e.g. `2082/83`). Empty string = unset. */
  fiscalYear: string;
  /** `institutions.Country` id, or `""` for "all countries". */
  country: string;
}
