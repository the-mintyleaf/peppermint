/**
 * The slice of form values the checklist chooser reads and writes. Any form
 * that hosts `ChecklistChoiceField` includes these three keys.
 */
export interface ChecklistChoiceValues extends Record<string, unknown> {
  target_country: string;
  /**
   * A workflow template id, `CHECKLIST_BLANK`, `CHECKLIST_LATER`, or `""`
   * when nothing has been picked yet.
   */
  checklist: string;
  /** Name for a blank checklist; defaults to "<Country> checklist" when left empty. */
  checklist_title: string;
}

export interface ChecklistChoiceFieldProps {
  isLoading: boolean;
  /** Offer "Decide later" (adding a journey) — not when setting one up on purpose. */
  allowLater: boolean;
}

/** One radio-card option in the chooser. */
export interface ChoiceCardProps {
  value: string;
  title: string;
  detail: string;
  badge?: string;
}
