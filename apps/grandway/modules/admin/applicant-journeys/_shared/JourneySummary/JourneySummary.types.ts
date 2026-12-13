import type {
  ApplicantJourney,
  ApplicantJourneyDetail,
} from "../../applicantJourneys.types";

export interface JourneySummaryProps {
  /** A list row or the detail — the detail adds notes. */
  journey: ApplicantJourney | ApplicantJourneyDetail;
  /** Shows an Edit button in the card's header. */
  onEdit?: () => void;
}
