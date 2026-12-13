"use client";

import { useState } from "react";
import { useDocumentEditor } from "../../context";
import { DocumentFormModal } from "../DocumentFormModal";
import { getDocumentTypeConfig } from "../../documentTypeConfig";
import type { DocumentContent } from "../../documents.types";

/**
 * The deliberate "Edit fields → Save" surface. Grandway's document update takes no
 * `change_reason` (the audit log records the edit as a marker, and `content` replaces
 * wholesale), so this is a plain fields form — each document type's `Form` owns its own
 * submit control. Blank fields simply save the current content unchanged.
 *
 * The modal closes when the save **succeeds**, not when it is sent: a refused save
 * leaves the operator's edits on screen (and lets the certificate form mark the
 * fields the backend refused) instead of throwing them away behind a toast.
 */
export function EditFieldsModal() {
  const {
    activeDocument,
    editFieldsModalOpen,
    setEditFieldsModalOpen,
    saveDocumentContent,
    isSavingContent,
    studentFullData,
    signatures,
    canEdit,
  } = useDocumentEditor();

  // A tabbed form (the bank statement sheet) sizes the modal per tab; every other form
  // leaves this null and the type's static `formModalSize` wins.
  const [formSize, setFormSize] = useState<string | number | null>(null);
  const [sizedType, setSizedType] = useState(activeDocument?.type);

  // Opening a different document type drops the previous form's width.
  if (sizedType !== activeDocument?.type) {
    setSizedType(activeDocument?.type);
    setFormSize(null);
  }

  // Belt and braces — the provider already refuses to open it for a reader.
  if (!canEdit || !activeDocument) return null;

  const config = getDocumentTypeConfig(activeDocument.type);
  const Form = config.Form;

  const handleSubmit = (content: DocumentContent) => {
    const saving = saveDocumentContent(activeDocument.id, content);
    // The rejection is handled here (stay open — the provider already toasted);
    // the promise itself goes back to forms that want to mark field errors.
    saving.then(
      () => setEditFieldsModalOpen(false),
      () => undefined,
    );
    return saving;
  };

  return (
    <DocumentFormModal
      opened={editFieldsModalOpen}
      onClose={() => setEditFieldsModalOpen(false)}
      title={`Edit ${config.label} Fields`}
      size={formSize ?? config.formModalSize ?? "xl"}
    >
      {/* The theme zeroes the modal body padding; each `Form` supplies its own. */}
      {Form && (
        <Form
          // A fresh form per document: forms read `initialContent` once, and
          // "Edit in Annual income" switches documents with the modal open.
          key={activeDocument.id}
          applicantId={activeDocument.applicantId}
          studentFullData={studentFullData}
          initialContent={activeDocument.content}
          signatures={signatures}
          onSubmit={handleSubmit}
          onModalSizeChange={setFormSize}
          isLoading={isSavingContent}
        />
      )}
    </DocumentFormModal>
  );
}
