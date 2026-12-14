"use client";

import Link from "next/link";
import {
  ActionIcon,
  Anchor,
  Box,
  Button,
  CopyButton,
  Group,
  Menu,
  Stack,
  Text,
  Title,
  Tooltip,
  dayjs,
} from "@peppermint/ui";
import { AlarmIcon } from "@phosphor-icons/react/dist/csr/Alarm";
import { ArchiveIcon } from "@phosphor-icons/react/dist/csr/Archive";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowCounterClockwise";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { NotePencilIcon } from "@phosphor-icons/react/dist/csr/NotePencil";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { PhoneIcon } from "@phosphor-icons/react/dist/csr/Phone";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";

import { useCapabilities } from "@/config/access";
import { workspaceEditorHref } from "@/modules/admin/documents/documents.queries";

import { applicantDisplayName } from "../../../../applicants.labels";
import { useApplicantLifecycleActions } from "../../../../applicants.lifecycle";
import { ApplicantPhoto } from "../../../../photograph";
import { ApplicantStatusSwitch } from "../../../list/components/ApplicantStatusSwitch";
import { ApplicantAssigneeControl } from "../ApplicantAssigneeControl";
import type {
  ContactLinkProps,
  RecordMenuProps,
  WorkspaceHeaderProps,
} from "./WorkspaceHeader.types";

/** A way to reach the applicant: click to call or write, or copy it. */
function ContactLink({ href, value, noun, icon }: ContactLinkProps) {
  return (
    <Group gap={4} wrap="nowrap" style={{ minWidth: 0 }}>
      <Text c="dimmed" span style={{ display: "inline-flex" }}>
        {icon}
      </Text>
      <Anchor href={href} size="sm" c="var(--mantine-color-text)" truncate>
        {value}
      </Anchor>
      <CopyButton value={value} timeout={1500}>
        {({ copied, copy }) => (
          <Tooltip label={copied ? "Copied" : `Copy ${noun}`} withArrow>
            <ActionIcon
              size="sm"
              variant="subtle"
              color={copied ? "teal" : "gray"}
              onClick={copy}
              aria-label={copied ? `Copied ${noun}` : `Copy ${noun}`}
            >
              {copied ? (
                <CheckIcon size={13} aria-hidden />
              ) : (
                <CopyIcon size={13} aria-hidden />
              )}
            </ActionIcon>
          </Tooltip>
        )}
      </CopyButton>
    </Group>
  );
}

/**
 * The record's rare, heavy levers, kept apart from the daily ones: Archive
 * (the soft delete) and its undo. Renders nothing for someone who can do
 * neither.
 */
function RecordMenu({ applicant }: RecordMenuProps) {
  const lifecycle = useApplicantLifecycleActions(applicant);
  if (!lifecycle.canArchive && !lifecycle.canRestore) return null;
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon
          size="md"
          variant="default"
          aria-label="More actions for this applicant"
        >
          <DotsThreeIcon size={16} weight="bold" aria-hidden />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {lifecycle.canArchive ? (
          <Menu.Item
            color="red"
            leftSection={<ArchiveIcon size={14} aria-hidden />}
            onClick={lifecycle.confirmArchive}
          >
            Archive (soft delete)…
          </Menu.Item>
        ) : null}
        {lifecycle.canRestore ? (
          <Menu.Item
            leftSection={<ArrowCounterClockwiseIcon size={14} aria-hidden />}
            onClick={lifecycle.confirmRestore}
          >
            Restore applicant…
          </Menu.Item>
        ) : null}
      </Menu.Dropdown>
    </Menu>
  );
}

/**
 * The profile header, above every tab. It answers who this is and what state
 * the file is in (photo, name, status, who holds it), how to reach them (call,
 * email, copy), and what to do now: the next action leads the quick actions,
 * and the record's own levers (documents, edit, archive) sit apart on the
 * right.
 */
export function WorkspaceHeader({
  applicant,
  nextAction,
  onAddNote,
  onAddFollowUp,
  onNewJourney,
  className,
}: WorkspaceHeaderProps) {
  const caps = useCapabilities();
  const name = applicantDisplayName(applicant);
  const phone =
    applicant.contact_numbers.find((c) => c.is_primary)?.number ??
    applicant.contact_numbers[0]?.number;

  return (
    <Box p="md" className={className}>
      <Stack gap="md">
        <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
          <Group gap="md" wrap="nowrap" align="center" style={{ minWidth: 0 }}>
            <ApplicantPhoto applicantId={applicant.id} name={name} size={72} />
            <Stack gap={6} style={{ minWidth: 0 }}>
              <Group gap="sm" wrap="wrap">
                <Title order={1} size="h3" lineClamp={1}>
                  {name}
                </Title>
                <ApplicantStatusSwitch
                  applicant={applicant}
                  fullWidth={false}
                />
              </Group>
              <Group gap="md" wrap="wrap">
                {phone ? (
                  <ContactLink
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    value={phone}
                    noun="phone number"
                    icon={<PhoneIcon size={14} aria-hidden />}
                  />
                ) : null}
                {applicant.email ? (
                  <ContactLink
                    href={`mailto:${applicant.email}`}
                    value={applicant.email}
                    noun="email"
                    icon={<EnvelopeSimpleIcon size={14} aria-hidden />}
                  />
                ) : null}
                {!phone && !applicant.email ? (
                  <Text size="sm" c="dimmed">
                    No contact details yet
                  </Text>
                ) : null}
              </Group>
              <Group gap="md" wrap="wrap">
                <ApplicantAssigneeControl applicant={applicant} />
                <Text size="xs" c="dimmed">
                  Added {dayjs(applicant.created_at).format("MMM D, YYYY")}
                </Text>
                {applicant.originating_lead_id ? (
                  <Anchor
                    size="xs"
                    component={Link}
                    href={`/admin/lead-management?lead=${applicant.originating_lead_id}`}
                  >
                    From a lead
                  </Anchor>
                ) : null}
              </Group>
            </Stack>
          </Group>

          <Group gap="xs" wrap="nowrap">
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
            <RecordMenu applicant={applicant} />
          </Group>
        </Group>

        <Group gap="xs" wrap="wrap" role="group" aria-label="Quick actions">
          {nextAction}
          {onAddNote ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<NotePencilIcon size={14} aria-hidden />}
              onClick={onAddNote}
            >
              Add note
            </Button>
          ) : null}
          {onAddFollowUp ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<AlarmIcon size={14} aria-hidden />}
              onClick={onAddFollowUp}
            >
              Add follow-up
            </Button>
          ) : null}
          {onNewJourney ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<PlusIcon size={14} aria-hidden />}
              onClick={onNewJourney}
            >
              New journey
            </Button>
          ) : null}
        </Group>
      </Stack>
    </Box>
  );
}
