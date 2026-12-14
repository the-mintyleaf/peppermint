import type { ApplicantDetail } from "../../../../applicants.types";

export interface ApplicantNotesPanelProps {
  applicant: ApplicantDetail;
  /** Anchor id for the card. */
  id?: string;
  /** DOM id for the note box, so "Add note" can focus it. */
  composerId?: string;
}
