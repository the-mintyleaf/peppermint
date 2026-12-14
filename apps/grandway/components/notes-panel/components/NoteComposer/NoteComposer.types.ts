import type { NoteFormValues, NoteTabCategory } from "../../NotesPanel.types";

export interface NoteComposerProps {
  /** The category a fresh note box starts on (the feed's filter, if it is one). */
  defaultCategory: NoteTabCategory;
  /** Accessible name and placeholder of the textarea. */
  bodyLabel: string;
  /** DOM id for the textarea, so a host can focus it. */
  bodyId?: string;
  /** Saves the note. Reject with the API error to keep the draft in place. */
  onCreate: (values: NoteFormValues) => Promise<void>;
  popoverZIndex?: number;
}
