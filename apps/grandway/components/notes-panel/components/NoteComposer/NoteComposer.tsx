"use client";

import { useState } from "react";

import type { NoteFormValues } from "../../NotesPanel.types";
import { NoteForm } from "../NoteForm";
import type { NoteComposerProps } from "./NoteComposer.types";

/**
 * The note box at the top of the feed, always open: writing a note is the
 * most frequent thing done here, so it costs no click to start. The category
 * is picked in the box itself, so what is being written never depends on
 * which filter the feed happens to be on.
 *
 * The form reads its initial values once, so a saved or cleared note remounts
 * it (the key) to get an empty box back. It lives outside the feed, so a
 * half-written draft survives a filter or page change.
 */
export function NoteComposer({
  defaultCategory,
  bodyLabel,
  bodyId,
  onCreate,
  popoverZIndex,
}: NoteComposerProps) {
  const [resetKey, setResetKey] = useState(0);
  const reset = () => setResetKey((key) => key + 1);

  const handleSubmit = async (values: NoteFormValues) => {
    // A refused save rejects here, so the draft stays in the box.
    await onCreate(values);
    reset();
  };

  return (
    <NoteForm
      key={resetKey}
      mode="create"
      persistent
      initialValues={{ body: "", noted_at: null, category: defaultCategory }}
      submitLabel="Add note"
      bodyLabel={bodyLabel}
      bodyId={bodyId}
      showCategory
      onSubmit={handleSubmit}
      onCancel={reset}
      popoverZIndex={popoverZIndex}
    />
  );
}
