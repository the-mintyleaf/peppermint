"use client";

import {
  Anchor,
  Button,
  Group,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";

import {
  ProfileList,
  ProfileListRow,
  ProfilePanelHeader,
} from "@/components/profile";

import type {
  ApplicantAttentionListProps,
  NextActionButtonProps,
} from "./ApplicantAttentionList.types";

/**
 * Everything waiting on this applicant, most urgent first. Each row takes the
 * operator to the place the work is done. A source that failed is said in
 * words, so an empty list is never a false "all clear".
 */
export function ApplicantAttentionList({
  next,
  archived,
  onSelect,
}: ApplicantAttentionListProps) {
  return (
    <Stack gap="sm">
      <ProfilePanelHeader
        title="Needs attention"
        description="What this applicant is waiting on, most urgent first"
        count={next.actions.length || undefined}
      />
      {archived ? (
        <Text size="sm" c="dimmed">
          Archived. Restore the applicant to pick the work back up.
        </Text>
      ) : next.isLoading && next.actions.length === 0 ? (
        <Stack gap="xs" aria-label="Checking what needs attention">
          <Skeleton height={28} />
          <Skeleton height={28} />
          <Skeleton height={28} />
        </Stack>
      ) : next.actions.length === 0 &&
        next.failedSources.length === 0 &&
        !next.partialNote ? (
        <Text size="sm" c="dimmed">
          Nothing is waiting on this applicant.
        </Text>
      ) : (
        <ProfileList>
          {next.actions.map((action, index) => (
            <ProfileListRow key={`${action.kind}-${index}`}>
              <UnstyledButton
                onClick={() => onSelect(action)}
                style={{ width: "100%" }}
              >
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <ThemeIcon
                      size="sm"
                      variant="light"
                      color={action.tone}
                      radius="xl"
                    >
                      <WarningCircleIcon size={14} aria-hidden />
                    </ThemeIcon>
                    <Stack gap={0} style={{ minWidth: 0 }}>
                      <Text size="sm" fw={500} lineClamp={1}>
                        {action.label}
                      </Text>
                      {action.detail ? (
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {action.detail}
                        </Text>
                      ) : null}
                    </Stack>
                  </Group>
                  <CaretRightIcon size={14} aria-hidden />
                </Group>
              </UnstyledButton>
            </ProfileListRow>
          ))}
        </ProfileList>
      )}
      {!archived && next.partialNote ? (
        <Text size="xs" c="dimmed">
          {next.partialNote}
        </Text>
      ) : null}
      {!archived && next.failedSources.length > 0 ? (
        <Group gap={6}>
          <Text size="xs" c="dimmed">
            Couldn&apos;t check {next.failedSources.join(", ")}.
          </Text>
          <Anchor component="button" size="xs" onClick={next.retry}>
            Try again
          </Anchor>
        </Group>
      ) : null}
    </Stack>
  );
}

/**
 * The page's one filled button: the most urgent next action. While the
 * sources load it holds its place; with nothing waiting it says so, but never
 * while a source has failed.
 */
export function NextActionButton({
  next,
  archived,
  onSelect,
}: NextActionButtonProps) {
  if (archived) return null;
  const first = next.actions[0];
  if (first) {
    return (
      <Button
        size="xs"
        onClick={() => onSelect(first)}
        title={first.detail}
        style={{ maxWidth: 360 }}
      >
        <Text size="xs" fw={600} truncate inherit>
          {first.label}
        </Text>
      </Button>
    );
  }
  if (next.isLoading) return <Skeleton height={30} width={180} radius="sm" />;
  if (next.failedSources.length > 0 || next.partialNote) return null;
  return (
    <Text size="xs" c="dimmed">
      Nothing waiting
    </Text>
  );
}
