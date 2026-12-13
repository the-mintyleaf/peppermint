import type { ApplicantJourney } from "../../applicantJourneys.types";

export interface JourneySummaryProps {
  journey: ApplicantJourney;
  /** Shows an Edit button in the card's header. */
  onEdit?: () => void;
}
