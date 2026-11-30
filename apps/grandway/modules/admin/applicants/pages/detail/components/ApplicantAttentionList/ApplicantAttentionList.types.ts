import type {
  ApplicantNextAction,
  ApplicantNextActionsResult,
} from "../../ApplicantDetail.types";

export interface ApplicantAttentionListProps {
  next: ApplicantNextActionsResult;
  archived: boolean;
  onSelect: (action: ApplicantNextAction) => void;
}

export interface NextActionButtonProps {
  next: ApplicantNextActionsResult;
  archived: boolean;
  onSelect: (action: ApplicantNextAction) => void;
}
