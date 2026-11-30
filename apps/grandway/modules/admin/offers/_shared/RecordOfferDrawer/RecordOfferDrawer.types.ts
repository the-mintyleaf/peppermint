import type { ApplicantJourney } from "@/modules/admin/applicant-journeys/applicantJourneys.types";
import type { OfferDetail } from "../../offers.types";

export interface RecordOfferDrawerProps {
  /** The journey the offer is recorded against; never asked for in the form. */
  journey: ApplicantJourney;
  opened: boolean;
  onClose: () => void;
  /** Fires with the created draft before the panel closes, so the host can open it. */
  onCreated: (offer: OfferDetail) => void;
}
