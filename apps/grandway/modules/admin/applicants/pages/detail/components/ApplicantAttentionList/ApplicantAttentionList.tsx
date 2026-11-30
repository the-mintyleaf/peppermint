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
import { AlarmIcon } from "@phosphor-icons/react/dist/csr/Alarm";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { FileMagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/FileMagnifyingGlass";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { MapPinIcon } from "@phosphor-icons/react/dist/csr/MapPin";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { SealCheckIcon } from "@phosphor-icons/react/dist/csr/SealCheck";
import type { ComponentType } from "react";

import {
  ProfileList,
  ProfileListRow,
  ProfilePanelHeader,
} from "@/components/profile";

import type { NextActionKind } from "../../ApplicantDetail.types";
import classes from "./ApplicantAttentionList.module.css";
import type {
  ApplicantAttentionListProps,
  NextActionButtonProps,
} from "./ApplicantAttentionList.types";

/** The icon says what kind of work it is; the tone says how urgent. */
const KIND_ICONS: Record<
  NextActionKind,
  ComponentType<{ size?: number; "aria-hidden"?: boolean }>
> = {
  reminder_due: AlarmIcon,
  offer_reply_due: SealCheckIcon,
  journey_incomplete: MapPinIcon,
  worklist_missing: ListChecksIcon,
  worklist_outstanding: ListChecksIcon,
  first_journey: PlusIcon,
  files_to_verify: FileMagnifyingGlassIcon,
};

/**
 * Everything waiting on this applicant, most urgent first. Each row takes the
 * operator to the place the work is done. A source that failed is said in
 * words, so an empty list is never a false "all clear".
 */
export function ApplicantAttentionList({
  next,
  archived,
  canRestore,
  onSelect,
}: ApplicantAttentionListProps) {
  const itemCount = next.actions.reduce((sum, a) => sum + (a.count ?? 1), 0);
  return (
    <Stack gap="sm">
      <ProfilePanelHeader
        title="Needs attention"
        description="What this applicant is waiting on, most urgent first"
        count={itemCount || undefined}
      />
      {archived ? (
        <Text size="sm" c="dimmed">
          Archived, so nothing is tracked here until the applicant is restored
          {canRestore ? "." : ". Ask an Admin to restore it."}
        </Text>
      ) : next.isLoading ? (
        // Until every source is in, the order isn't final; rows would reorder.
        <Stack
          gap="xs"
          role="status"
          aria-label="Checking what needs attention"
        >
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
          {next.actions.map((action, index) => {
            const Icon = KIND_ICONS[action.kind];
            return (
              <ProfileListRow key={`${action.kind}-${index}`}>
                <UnstyledButton
                  onClick={() => onSelect(action)}
                  className={classes.row}
                >
                  <Group justify="space-between" wrap="nowrap" gap="sm">
                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                      <ThemeIcon
                        size="sm"
                        variant="light"
                        color={action.tone}
                        radius="xl"
                      >
                        <Icon size={14} aria-hidden />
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
            );
          })}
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
  // Loading first: the top action can change as later sources arrive, and a
  // label changing under the cursor sends the operator to the wrong job.
  if (next.isLoading) return <Skeleton height={30} width={180} radius="sm" />;
  const first = next.actions[0];
  if (first) {
    return (
      <Button
        size="xs"
        onClick={() => onSelect(first)}
        title={[first.label, first.detail].filter(Boolean).join(" — ")}
        style={{ maxWidth: 360 }}
      >
        <Text span size="xs" fw={600} truncate inherit>
          {first.label}
        </Text>
      </Button>
    );
  }
  if (next.failedSources.length > 0 || next.partialNote) return null;
  return (
    <Text size="xs" c="dimmed">
      Nothing waiting
    </Text>
  );
}
