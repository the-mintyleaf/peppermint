"use client";

import Link from "next/link";
import { Badge, Group, Stack, Text, UnstyledButton } from "@peppermint/ui";
import { applicantWorkspaceHref } from "@/lib/applicantLinks";
import {
  formatDueDate,
  formatDueDistance,
} from "@/modules/admin/reminders/reminders.utils";
import { DASHBOARD_LINKS } from "../dashboard.links";
import type { ReminderRowViewProps } from "./ReminderRowView.types";

/**
 * One due follow-up; the whole row is the link. An applicant's reminder opens
 * that applicant. A client has no page of its own — the directory opens records
 * in a drawer — so a client's reminder opens the client list.
 */
export function ReminderRowView({
  reminder,
  today,
  tone,
}: ReminderRowViewProps) {
  const href = reminder.applicant
    ? applicantWorkspaceHref(reminder.applicant)
    : DASHBOARD_LINKS.clients;

  return (
    <UnstyledButton
      component={Link}
      href={href}
      py="sm"
      style={{ display: "block", width: "100%" }}
    >
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text size="sm" truncate>
            {reminder.note || "No note"}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {reminder.owner_type === "applicant" ? "Applicant" : "Client"} · set
            by {reminder.created_by_username}
          </Text>
        </Stack>
        <Stack gap={2} align="flex-end" style={{ flex: "none" }}>
          {/* The badge says how late in words; the colour only repeats it. */}
          <Badge size="sm" radius="sm" variant="light" color={tone}>
            {formatDueDistance(reminder.due_date, today)}
          </Badge>
          <Text size="xs" c="dimmed">
            {formatDueDate(reminder.due_date)}
          </Text>
        </Stack>
      </Group>
    </UnstyledButton>
  );
}
