"use client";

import { useState } from "react";
import {
  Button,
  Group,
  Modal,
  Select,
  Stack,
  Text,
  Textarea,
} from "@peppermint/ui";
import { useUpdateItemStatus } from "../../../../checklists.hooks";
import { ITEM_STATUS_OPTIONS } from "../../../../checklists.labels";
import type { ItemStatus } from "../../../../checklists.types";
import { EvidencePickerField } from "../EvidencePickerField";
import type { ItemStatusModalProps } from "./ItemStatusModal.types";

const NOTE_REQUIRED = new Set<ItemStatus>(["waived", "blocked"]);

/**
 * The daily act (`POST /<id>/items/<item_id>/status/`) — the ONLY way an
 * item's status changes (the item PATCH is descriptive-only, §7).
 * `status_note` is required up front for `waived`/`blocked` (made a required
 * field on the option, not discovered by a `CHECKLISTS_STATUS_NOTE_REQUIRED`
 * failure). Evidence is optional and only ever relevant to a `document` item;
 * it is picked inline (`EvidencePickerField`) from the applicant's and the
 * journey's files, so this is the only dialog the flow opens.
 * The response carries no `progress` — the mutation invalidates this
 * checklist's own detail key, which is the only way progress ever refreshes.
 */
export function ItemStatusModal({
  checklistId,
  applicantId,
  journeyId,
  item,
  opened,
  onClose,
  initialStatus,
}: ItemStatusModalProps) {
  const [status, setStatus] = useState<ItemStatus>(
    initialStatus ?? item.status,
  );
  const [statusNote, setStatusNote] = useState(item.status_note);
  const [evidenceFileId, setEvidenceFileId] = useState<string | null>(
    item.evidence_file,
  );
  const [clearEvidence, setClearEvidence] = useState(false);
  const mutation = useUpdateItemStatus(checklistId);

  const needsNote = NOTE_REQUIRED.has(status);
  const canSubmit = !needsNote || statusNote.trim().length > 0;
  const evidenceValue = clearEvidence ? null : evidenceFileId;

  const handleClose = () => {
    setStatus(initialStatus ?? item.status);
    setStatusNote(item.status_note);
    setEvidenceFileId(item.evidence_file);
    setClearEvidence(false);
    onClose();
  };

  // `null` on a fresh pick undoes the pick (back to the saved file); `null` on
  // the saved file itself becomes an explicit `clear_evidence`. Picking a file
  // always cancels a pending clear.
  const handleEvidenceChange = (fileId: string | null) => {
    if (fileId === null && evidenceFileId !== item.evidence_file) {
      setEvidenceFileId(item.evidence_file);
      setClearEvidence(false);
      return;
    }
    if (fileId === null && item.evidence_file) {
      setClearEvidence(true);
      return;
    }
    setEvidenceFileId(fileId);
    setClearEvidence(false);
  };

  const handleSubmit = () => {
    mutation.mutate(
      {
        itemId: item.id,
        body: {
          status,
          ...(statusNote.trim() ? { status_note: statusNote.trim() } : {}),
          ...(clearEvidence
            ? { clear_evidence: true }
            : evidenceFileId && evidenceFileId !== item.evidence_file
              ? { evidence_file: evidenceFileId }
              : {}),
        },
      },
      { onSuccess: handleClose },
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Update item status"
      centered
    >
      <Stack gap="md" p="md">
        <Text size="sm" fw={500}>
          {item.label}
        </Text>

        <Select
          label="New status"
          data={ITEM_STATUS_OPTIONS}
          allowDeselect={false}
          disabled={mutation.isPending}
          value={status}
          onChange={(value) => setStatus((value ?? item.status) as ItemStatus)}
        />

        <Textarea
          label={needsNote ? "Note" : "Note (optional)"}
          placeholder={
            needsNote
              ? "Why is this item being waived or blocked?"
              : "Anything worth recording"
          }
          // Says why Update status waits, without an error before anyone typed.
          description={
            needsNote ? "Needed to waive or block an item" : undefined
          }
          autosize
          minRows={2}
          required={needsNote}
          disabled={mutation.isPending}
          value={statusNote}
          onChange={(event) => setStatusNote(event.currentTarget.value)}
        />

        {item.item_type === "document" ? (
          <EvidencePickerField
            applicantId={applicantId}
            journeyId={journeyId}
            value={evidenceValue}
            onChange={handleEvidenceChange}
            disabled={mutation.isPending}
          />
        ) : null}

        <Group justify="flex-end" gap="xs">
          <Button
            variant="default"
            size="xs"
            onClick={handleClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button
            size="xs"
            loading={mutation.isPending}
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            Update status
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
