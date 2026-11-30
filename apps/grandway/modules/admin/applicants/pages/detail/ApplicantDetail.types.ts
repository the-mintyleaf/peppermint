import type { WorkspaceLinkState } from "@/lib/applicantLinks";

import type { ApplicantDetail } from "../../applicants.types";

export interface ArchivedBannerProps {
  applicant: ApplicantDetail;
}

export interface ApplicantWorkspaceProps {
  applicant: ApplicantDetail;
}

export type NextActionKind =
  | "reminder_due"
  | "offer_reply_due"
  | "journey_incomplete"
  | "worklist_missing"
  | "worklist_outstanding"
  | "first_journey"
  | "files_to_verify";

/** Where acting on a next action takes the operator. */
export type NextActionTarget =
  | { kind: "link"; state: WorkspaceLinkState }
  | { kind: "follow-ups" }
  | { kind: "new-journey" };

export interface ApplicantNextAction {
  kind: NextActionKind;
  /** Says what to do: "Record the decision: Monash University". */
  label: string;
  /** One supporting fact: "Deadline was 12 Nov". */
  detail?: string;
  tone: "red" | "orange" | "blue" | "gray";
  target: NextActionTarget;
  /** How many items this row stands for ("3 more reminders due" is 3). */
  count?: number;
}

export interface NextActionInputs {
  today: string;
  archived: boolean;
  reminders:
    | { id: string; note: string; due_date: string; status: string }[]
    | null;
  offers:
    | {
        id: string;
        journey: string;
        status: string;
        institution_name: string;
        response_deadline: string | null;
        is_response_overdue: boolean;
      }[]
    | null;
  journeys:
    | {
        id: string;
        stage: string;
        target_country: string;
        created_at: string;
      }[]
    | null;
  /** Active worklists only. */
  worklists:
    | {
        journey: string;
        progress: {
          required_total: number;
          required_resolved: number;
          blocked: number;
        };
      }[]
    | null;
  /** Pending files across owners; null when not checked (not an Admin, or failed). */
  pendingFiles: number | null;
}

export interface ApplicantNextActionsResult {
  actions: ApplicantNextAction[];
  isLoading: boolean;
  /** Plain names of the sources that failed: "follow-ups", "offers" … */
  failedSources: string[];
  /** Set when only part of the record could be checked (too many journeys). */
  partialNote: string | null;
  retry: () => void;
}
