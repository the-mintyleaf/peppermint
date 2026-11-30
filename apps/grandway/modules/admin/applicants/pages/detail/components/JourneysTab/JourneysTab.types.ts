import type { JourneySection, WorkspaceLinkState } from "@/lib/applicantLinks";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface JourneysTabProps {
  applicant: ApplicantDetail;
  journeyId: string | null;
  section: JourneySection;
  offerId: string | null;
  onChange: (change: WorkspaceLinkState) => void;
}
