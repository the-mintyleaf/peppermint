import type { ChecklistProgress } from "@/modules/admin/checklists/checklists.types";
import type { ApplicantJourneyDetail } from "../../../../applicantJourneys.types";

export interface JourneyChecklistPanelProps {
  journey: ApplicantJourneyDetail;
}

export interface ProgressLineProps {
  title: string;
  progress: ChecklistProgress;
}
