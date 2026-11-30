import type { ChecklistItem, ItemStatus } from "../../../../checklists.types";

export interface ItemStatusModalProps {
  checklistId: string;
  applicantId: string;
  /**
   * The checklist's journey (`Checklist.journey`). Its files are offered as
   * evidence beside the applicant's; `null` offers the applicant's only.
   */
  journeyId: string | null;
  item: ChecklistItem;
  opened: boolean;
  onClose: () => void;
  /**
   * Status the form opens on. Defaults to the item's current status; the list's
   * switch passes the status its menu action named ("Waive…" opens on `waived`),
   * so the modal starts where the user already said they were going.
   */
  initialStatus?: ItemStatus;
}
