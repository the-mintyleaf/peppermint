import type { ApplicantJourney } from "../../applicantJourneys.types";

export interface SetUpChecklistFormProps {
  /** The journey getting a checklist. With no destination yet, the form asks for one first. */
  journey: ApplicantJourney;
  /** Called once the checklist exists. */
  onDone?: () => void;
  /** Shows a Cancel beside the submit button. */
  onCancel?: () => void;
  /** Inset the form (modal body); off when the host already pads. */
  padded?: boolean;
}
