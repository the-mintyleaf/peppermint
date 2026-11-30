"use client";

import { useMemo } from "react";
import {
  Button,
  Group,
  Loader,
  Radio,
  ScrollArea,
  Stack,
  Text,
  dayjs,
} from "@peppermint/ui";
import { PaperclipIcon } from "@phosphor-icons/react/dist/csr/Paperclip";
// Concrete-file imports, never the uploaded-files barrel — cycle-safe (dispatch-brief precedent).
import { useApplicantFiles } from "@/modules/admin/uploaded-files/uploadedFiles.hooks";
import { FILE_CATEGORY_LABELS } from "@/modules/admin/uploaded-files/uploadedFiles.labels";
import type { FileOwnerRef } from "@/modules/admin/uploaded-files/uploadedFiles.types";
import type {
  EvidencePickerFieldProps,
  OwnerSectionProps,
} from "./EvidencePickerField.types";

/**
 * Evidence as a field inside `ItemStatusModal`, not a second dialog: one radio
 * list, banded by owner — "This applicant", then "This journey". The contract
 * accepts a file owned by the checklist's journey or that journey's applicant
 * (`docs/backend/checklists/INTEGRATION.md` §"Item status"), so listing only
 * those two owners means `CHECKLISTS_EVIDENCE_NOT_ALLOWED` can't be produced
 * from here. Each owner's list is its first page of 100 non-archived files —
 * the same request (and cache entry) as that owner's `FilesPanel`.
 */
export function EvidencePickerField({
  applicantId,
  journeyId,
  value,
  onChange,
  disabled,
}: EvidencePickerFieldProps) {
  const owners = useMemo<FileOwnerRef[]>(
    () => [
      {
        key: "applicant",
        scope: { applicant: applicantId },
        label: "This applicant",
      },
      ...(journeyId
        ? [
            {
              key: "journey",
              scope: { journey: journeyId },
              label: "This journey",
            },
          ]
        : []),
    ],
    [applicantId, journeyId],
  );
  const { byOwner, isLoading, failedOwners, refetchFailed } =
    useApplicantFiles(owners);

  const listed = [...byOwner.values()].flat();
  const selectedFile = listed.find((file) => file.id === value);
  // Only claim the file is missing from the lists once every list has loaded.
  const listsComplete = !isLoading && failedOwners.length === 0;
  const unlistedLine = listsComplete
    ? "A file is attached that isn't in these lists (it may be archived)."
    : "A file is attached.";
  const selectionLine = selectedFile
    ? `Evidence: ${selectedFile.original_filename}`
    : unlistedLine;

  return (
    <Stack gap="xs">
      <Radio.Group
        label="Evidence"
        description="Optional. Pick the uploaded file that proves this item."
        value={value}
        onChange={onChange}
        disabled={disabled}
        size="xs"
      >
        <ScrollArea.Autosize mah={240} type="auto" mt="xs">
          {isLoading ? (
            <Group gap="xs" py="xs">
              <Loader size="xs" />
              <Text size="xs" c="dimmed">
                Loading files…
              </Text>
            </Group>
          ) : (
            <Stack gap="sm" pr="xs">
              {/* With nothing anywhere, one sentence below says so instead. */}
              {(listsComplete && listed.length === 0 ? [] : owners).map(
                (owner) => (
                  <OwnerSection
                    key={owner.key}
                    owner={owner}
                    files={byOwner.get(owner.key)}
                    failed={failedOwners.includes(owner)}
                  />
                ),
              )}
            </Stack>
          )}
        </ScrollArea.Autosize>
      </Radio.Group>

      {failedOwners.length > 0 ? (
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            Some files couldn&apos;t be loaded.
          </Text>
          <Button
            size="compact-xs"
            variant="default"
            onClick={refetchFailed}
            disabled={disabled}
          >
            Try again
          </Button>
        </Group>
      ) : null}

      {listsComplete && listed.length === 0 ? (
        <Text size="xs" c="dimmed">
          No files uploaded for this applicant
          {journeyId ? " or journey" : ""} yet. Upload one to the
          applicant&apos;s files, then attach it here.
        </Text>
      ) : null}

      {value !== null ? (
        <Group gap="xs">
          <PaperclipIcon size={14} aria-hidden />
          <Text size="xs" style={{ flex: 1 }}>
            {selectionLine}
          </Text>
          <Button
            size="compact-xs"
            variant="subtle"
            color="red"
            onClick={() => onChange(null)}
            disabled={disabled}
          >
            Remove evidence
          </Button>
        </Group>
      ) : null}
    </Stack>
  );
}

/** One owner's band: its label, then a radio per file (or why there are none). */
function OwnerSection({ owner, files, failed }: OwnerSectionProps) {
  return (
    <Stack gap={6}>
      <Text size="xs" fw={700} tt="uppercase" c="dimmed">
        {owner.label}
      </Text>
      {failed && !files ? (
        <Text size="xs" c="dimmed">
          Couldn&apos;t load these files.
        </Text>
      ) : !files || files.length === 0 ? (
        <Text size="xs" c="dimmed">
          No files.
        </Text>
      ) : (
        files.map((file) => (
          <Radio
            key={file.id}
            value={file.id}
            label={`${file.original_filename} (v${file.version_number})`}
            description={`${FILE_CATEGORY_LABELS[file.category]} · uploaded ${dayjs(file.created_at).format("MMM D, YYYY")}`}
          />
        ))
      )}
    </Stack>
  );
}
