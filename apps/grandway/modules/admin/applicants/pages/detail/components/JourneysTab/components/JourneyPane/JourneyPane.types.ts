import type { ReactNode } from "react";

import type { JourneySection } from "@/lib/applicantLinks";
import type { ApplicantJourneyDetail } from "@/modules/admin/applicant-journeys/applicantJourneys.types";
import type { Checklist } from "@/modules/admin/checklists/checklists.types";

export interface JourneyPaneProps {
  journeyId: string;
  /** The journey's active checklist from the shared list, for the section count. */
  checklist: Checklist | undefined;
  section: JourneySection;
  onSectionChange: (section: JourneySection) => void;
  onEdit: (journeyId: string) => void;
  /** The Offers section's body; it owns its own data. */
  renderOffers: (journey: ApplicantJourneyDetail) => ReactNode;
  /** The header's Record offer button; absent until offers can be recorded here. */
  onRecordOffer?: (journey: ApplicantJourneyDetail) => void;
  /** The Offers section's count once known. */
  offerCount?: number;
}
