import type { ApplicantJourney } from "@/modules/admin/applicant-journeys/applicantJourneys.types";

export interface JourneyOffersPanelProps {
  journey: ApplicantJourney;
  /** The open offer (`?offer=`), or `null` when every row is collapsed. */
  expandedOfferId: string | null;
  /** Single-open: called with the opened id, or `null` when the open row collapses. */
  onExpandedChange: (id: string | null) => void;
  /** Opens the host's Record offer side panel (the host owns the one drawer). */
  onRecordOffer: () => void;
}
