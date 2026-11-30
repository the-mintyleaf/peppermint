import type { ReactNode } from "react";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface WorkspaceHeaderProps {
  applicant: ApplicantDetail;
  /** The applicant's next action (the page's one filled button), when known. */
  nextAction?: ReactNode;
}
