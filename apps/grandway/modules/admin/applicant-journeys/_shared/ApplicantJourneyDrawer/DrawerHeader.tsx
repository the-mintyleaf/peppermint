"use client";

import { Divider, Group, Stack, Text, UnstyledButton } from "@peppermint/ui";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import type { DrawerHeaderProps } from "./ApplicantJourneyDrawer.types";
import classes from "./ApplicantJourneyDrawer.module.css";

function activeLine(count: number | null): string | null {
  if (count === null) return null;
  if (count === 0) return "No active journey";
  return count === 1 ? "1 active journey" : `${count} active journeys`;
}

/**
 * The drawer's navigation row on every view — deliberately small, so the
 * journey below stays the main heading: whose journeys these are, how many are
 * still running, and (away from the list) the way back, named as such. A
 * divider closes it off from the view below.
 */
export function DrawerHeader({
  applicantName,
  activeCount,
  onBack,
  action,
}: DrawerHeaderProps) {
  const heading = (
    <Stack gap={0} style={{ minWidth: 0 }}>
      <Text size="sm" fw={700} lineClamp={1}>
        {applicantName}
      </Text>
      <Text size="xs" c="dimmed">
        {onBack ? "Back to all journeys" : "All journeys"}
      </Text>
    </Stack>
  );
  const status = activeLine(activeCount);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="nowrap" gap="md">
        {onBack ? (
          <UnstyledButton
            onClick={onBack}
            className={classes.backLink}
            aria-label={`Back to all of ${applicantName}'s journeys`}
          >
            <Group gap="xs" wrap="nowrap">
              <CaretLeftIcon size={14} aria-hidden />
              {heading}
            </Group>
          </UnstyledButton>
        ) : (
          heading
        )}
        <Group gap="sm" wrap="nowrap" style={{ flexShrink: 0 }}>
          {status ? (
            <Text size="xs" c="dimmed">
              {status}
            </Text>
          ) : null}
          {action}
        </Group>
      </Group>
      <Divider />
    </Stack>
  );
}
