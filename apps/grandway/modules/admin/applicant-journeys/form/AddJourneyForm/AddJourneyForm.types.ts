import type { AddJourneyResult } from "../../applicantJourneys.hooks";
import type { JourneyFormValues } from "../JourneyForm.types";

/** The journey's own fields plus the checklist choice made alongside them. */
export interface AddJourneyValues extends JourneyFormValues {
  /** A workflow template id, `"blank"`, `"later"`, or `""` (not picked yet). */
  checklist: string;
  checklist_title: string;
}

export interface AddJourneyFormProps {
  /** Whose journey this is — fixed; the form never asks. */
  applicantId: string;
  /** The journey exists (its checklist may still have failed — see `checklistFailed`). */
  onAdded: (result: AddJourneyResult) => void;
  /** Shows a Cancel beside the submit button. */
  onCancel?: () => void;
  /** Inset the form (modal body); off when the host already pads (drawer). */
  padded?: boolean;
}
