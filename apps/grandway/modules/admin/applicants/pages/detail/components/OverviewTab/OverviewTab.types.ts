import type { ReactNode } from "react";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface OverviewTabProps {
  applicant: ApplicantDetail;
  /** "Needs attention", above the follow-ups, once it exists. */
  attention?: ReactNode;
  /** Scroll the follow-ups into view once this tab has rendered them. */
  scrollToFollowUps?: boolean;
  onScrolled?: () => void;
}
