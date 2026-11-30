"use client";

import Link from "next/link";
import { Anchor, Box, Button, Group, Stack, Text, Title } from "@peppermint/ui";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";

import { useCapabilities } from "@/config/access";
import { workspaceEditorHref } from "@/modules/admin/documents/documents.queries";

import { applicantDisplayName } from "../../../../applicants.labels";
import { ApplicantPhoto } from "../../../../photograph";
import type { WorkspaceHeaderProps } from "./WorkspaceHeader.types";

/**
 * The applicant's identity strip, shown above every tab: photo, name, how to
 * reach them and where they came from, then the next action and the quiet
 * Admin levers (open the documents, edit the record).
 */
export function WorkspaceHeader({
  applicant,
  nextAction,
}: WorkspaceHeaderProps) {
  const caps = useCapabilities();
  const name = applicantDisplayName(applicant);
  const phone =
    applicant.contact_numbers.find((c) => c.is_primary)?.number ??
    applicant.contact_numbers[0]?.number;
  const facts = [phone, applicant.email].filter(Boolean).join(" · ");

  return (
    <Box
      p="md"
      style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}
    >
      <Group justify="space-between" wrap="wrap" gap="sm">
        <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
          <ApplicantPhoto applicantId={applicant.id} name={name} size={40} />
          <Stack gap={0} style={{ minWidth: 0 }}>
            <Title order={1} size="h4" lineClamp={1}>
              {name}
            </Title>
            <Group gap={6} wrap="nowrap" style={{ minWidth: 0 }}>
              <Text size="xs" c="dimmed" truncate>
                {facts || "No contact details yet"}
              </Text>
              {applicant.originating_lead_id ? (
                <Anchor
                  size="xs"
                  component={Link}
                  href={`/admin/lead-management?lead=${applicant.originating_lead_id}`}
                  style={{ flex: "none" }}
                >
                  From a lead
                </Anchor>
              ) : null}
            </Group>
          </Stack>
        </Group>
        <Group gap="xs" wrap="wrap">
          {nextAction}
          {caps.documents ? (
            <Button
              size="xs"
              variant="default"
              component={Link}
              href={workspaceEditorHref(applicant.id)}
              leftSection={<FileTextIcon size={14} aria-hidden />}
            >
              Open documents
            </Button>
          ) : null}
          {caps.applicantEdit ? (
            <Button
              size="xs"
              variant="default"
              component={Link}
              href={`/admin/applicants/${applicant.id}/edit`}
              leftSection={<PencilSimpleIcon size={14} aria-hidden />}
            >
              Edit applicant
            </Button>
          ) : null}
        </Group>
      </Group>
    </Box>
  );
}
