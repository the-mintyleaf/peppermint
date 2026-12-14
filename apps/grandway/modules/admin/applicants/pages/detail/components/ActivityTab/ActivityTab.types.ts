import type { ActivityView } from "@/lib/applicantLinks";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface ActivityTabProps {
  applicant: ApplicantDetail;
  /** The card a link asked for (`?view=`); scrolled into view on arrival. */
  view: ActivityView;
  /** Put the cursor in the note box once this tab has rendered it. */
  focusComposer?: boolean;
  onComposerFocused?: () => void;
}
