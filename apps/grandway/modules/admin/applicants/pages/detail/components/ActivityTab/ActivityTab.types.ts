import type { ActivityView } from "@/lib/applicantLinks";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface ActivityTabProps {
  applicant: ApplicantDetail;
  view: ActivityView;
  onViewChange: (view: ActivityView) => void;
}
