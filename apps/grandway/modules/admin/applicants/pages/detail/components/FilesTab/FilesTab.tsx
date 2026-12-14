"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Anchor,
  Button,
  Group,
  SegmentedControl,
  Select,
  Stack,
  Text,
  dayjs,
} from "@peppermint/ui";

import {
  ProfileCard,
  ProfileList,
  ProfileListRow,
  ProfileSectionCard,
} from "@/components/profile";
import { useCapabilities } from "@/config/access";
import { ApplicantDocumentsPanel } from "@/modules/admin/documents/components/ApplicantDocumentsPanel";
import { FilesPanel } from "@/modules/admin/uploaded-files/_shared/FilesPanel";
import { VerifyFileModal } from "@/modules/admin/uploaded-files/_shared/components/VerifyFileModal";
import { FILE_CATEGORY_LABELS } from "@/modules/admin/uploaded-files/uploadedFiles.labels";
import type { UploadedFile } from "@/modules/admin/uploaded-files/uploadedFiles.types";

import { applicantDisplayName } from "../../../../applicants.labels";
import type { FilesTabProps, ReviewStripProps } from "./FilesTab.types";

/**
 * A segmented switch only for a few short labels; offers' labels are long, so
 * any offer (or more than three owners) gets a select.
 */
const SEGMENTED_MAX = 3;

/**
 * Every file on this applicant's record in one place. Files belong to the
 * applicant, a journey or an offer, and no endpoint lists across owners, so
 * the switch picks an owner and the same Files panel (upload, replace, edit,
 * preview, verify, archive) works on it. Admins also get every file waiting
 * for review, across owners, at the top.
 *
 * A role that can't read documents sees neither the documents block nor the
 * word in the tab name, so nothing discloses that documents exist.
 */
export function FilesTab({ applicant, owners, files }: FilesTabProps) {
  const caps = useCapabilities();
  const [ownerKey, setOwnerKey] = useState(owners[0]?.key ?? "");
  const selected = owners.find((o) => o.key === ownerKey) ?? owners[0];

  const label = (key: string, text: string) => {
    const count = files.byOwner.get(key)?.length;
    return count === undefined ? text : `${text} (${count})`;
  };
  const options = owners.map((o) => ({
    value: o.key,
    label: label(o.key, o.label),
  }));

  return (
    <Stack gap="md">
      {caps.fileReview ? <ReviewStrip files={files} /> : null}
      <ProfileCard>
        <Stack gap="sm">
          <Group gap="sm" wrap="wrap">
            <Text size="xs" fw={600} c="dimmed">
              Files for
            </Text>
            {owners.length <= SEGMENTED_MAX &&
            !owners.some((o) => o.key.startsWith("offer:")) ? (
              <SegmentedControl
                size="xs"
                value={selected?.key}
                onChange={setOwnerKey}
                data={options}
                aria-label="Whose files"
              />
            ) : (
              <Select
                size="xs"
                value={selected?.key}
                onChange={(value) => value && setOwnerKey(value)}
                data={options}
                allowDeselect={false}
                aria-label="Whose files"
                w={{ base: "100%", sm: 380 }}
              />
            )}
          </Group>
          {selected ? (
            <FilesPanel key={selected.key} scope={selected.scope} />
          ) : null}
        </Stack>
      </ProfileCard>
      {caps.documents ? (
        <ProfileCard>
          <ApplicantDocumentsPanel
            applicantId={applicant.id}
            applicantName={applicantDisplayName(applicant)}
          />
        </ProfileCard>
      ) : null}
    </Stack>
  );
}

/** Files waiting for an Admin's verification, across every owner. */
function ReviewStrip({ files }: ReviewStripProps) {
  const [verifying, setVerifying] = useState<UploadedFile | null>(null);
  if (files.isLoading) return null;
  const failed = files.failedOwners.length > 0;
  if (files.pending.length === 0 && !failed) return null;

  return (
    <ProfileSectionCard
      title="Waiting for review"
      description="Uploaded files nobody has verified yet"
      count={files.pending.length || undefined}
    >
      {files.pending.length > 0 ? (
        <ProfileList>
          {files.pending.map((file) => (
            <ProfileListRow key={file.id}>
              <Group justify="space-between" wrap="nowrap" gap="sm">
                <Stack gap={0} style={{ minWidth: 0 }}>
                  <Anchor
                    size="sm"
                    fw={500}
                    component={Link}
                    href={`/admin/files/${file.id}`}
                    lineClamp={1}
                  >
                    {file.original_filename}
                  </Anchor>
                  <Text size="xs" c="dimmed" lineClamp={1}>
                    {FILE_CATEGORY_LABELS[file.category]} · {file.ownerLabel} ·
                    Uploaded {dayjs(file.created_at).format("MMM D, YYYY")}
                  </Text>
                </Stack>
                <Button
                  size="xs"
                  variant="default"
                  aria-label={`Verify ${file.original_filename}`}
                  onClick={() => setVerifying(file)}
                >
                  Verify
                </Button>
              </Group>
            </ProfileListRow>
          ))}
        </ProfileList>
      ) : null}
      {failed ? (
        <Group gap={6}>
          <Text size="xs" c="dimmed">
            Some files couldn&apos;t be checked.
          </Text>
          <Anchor component="button" size="xs" onClick={files.refetchFailed}>
            Try again
          </Anchor>
        </Group>
      ) : null}
      {verifying ? (
        <VerifyFileModal
          file={verifying}
          opened
          onClose={() => setVerifying(null)}
        />
      ) : null}
    </ProfileSectionCard>
  );
}
