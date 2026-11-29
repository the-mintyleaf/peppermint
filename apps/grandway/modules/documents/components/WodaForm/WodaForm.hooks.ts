"use client";

import { useOptionalDocumentEditor } from "../../context";
import type { Document, DocumentContent } from "../../documents.types";
import {
  applyIncomeMaster,
  incomeSyncState,
  isIncomeFollower,
  isIncomeMaster,
  linkedFollowers,
  lockedIncomeColumns,
  syncedFieldNames,
} from "../../utils/wodaIncomeSync";

type Values = Record<string, unknown>;

export interface WodaIncomeSync {
  role: "master" | "follower" | null;
  documents: Document[];
  /**
   * The form's starting values. A linked follower takes its master's current
   * shared values, so it can never open (or be saved) out of date.
   */
  seedInitialValues: (values: Values) => Values;
  /** Form fields shown read-only for these values (a linked follower's shared ones). */
  lockedFields: (values: Values) => Set<string>;
  /** Income-table columns read-only for these values; `"all"` = the whole table. */
  lockedColumns: (values: Values) => string[] | "all";
  /** The Annual income form: the letters linked to it. */
  followers: Document[];
  /** Make another document the editor's active one (its Edit fields opens). */
  openDocument: (doc: Document) => void;
  /** The letter being edited, as the editor names it. */
  letterLabel: string;
}

const NO_LOCKS = new Set<string>();

/**
 * A Woda form's part in the Annual income sync (`utils/wodaIncomeSync.ts`):
 * whether it is the master, a follower or neither, and what that locks.
 * Outside an applicant's workspace (no editor, or a standalone document) it is
 * neither, and the form is fully editable.
 */
export function useWodaIncomeSync(
  documentType: string | undefined,
): WodaIncomeSync {
  const editor = useOptionalDocumentEditor();
  const documents = editor?.documents ?? [];
  const type = documentType ?? "";
  // Only in an applicant's workspace: a standalone editor holds this one
  // document, so a follower would wrongly see its master as removed.
  const inWorkspace = Boolean(editor?.applicantId) && !editor?.isStandalone;
  const role = !inWorkspace
    ? null
    : isIncomeMaster(type)
      ? "master"
      : isIncomeFollower(type)
        ? "follower"
        : null;
  const isLinked = (values: Values) =>
    role === "follower" && incomeSyncState(documents, values).kind === "linked";

  return {
    role,
    documents,
    seedInitialValues: (values) => {
      if (role !== "follower") return values;
      const state = incomeSyncState(documents, values);
      return state.kind === "linked"
        ? (applyIncomeMaster(
            type,
            values as DocumentContent,
            state.master.content,
          ) as Values)
        : values;
    },
    lockedFields: (values) =>
      isLinked(values) ? new Set(syncedFieldNames(type)) : NO_LOCKS,
    lockedColumns: (values) =>
      isLinked(values) ? lockedIncomeColumns(type) : [],
    followers:
      role === "master" && editor?.activeDocumentId
        ? linkedFollowers(documents, editor.activeDocumentId)
        : [],
    openDocument: (doc) => {
      editor?.setActiveDocumentId(doc.id);
      editor?.setEditFieldsModalOpen(true);
    },
    letterLabel: editor?.activeDocument?.label ?? "this letter",
  };
}
