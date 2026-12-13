"use client";

import {
  Divider,
  Group,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import type { DrawerHeaderProps } from "./ApplicantJourneyDrawer.types";
import classes from "./ApplicantJourneyDrawer.module.css";

function activeLine(count: number | null): string | null {
  if (count === null) return null;
  if (count === 0) return "No active journey";
  return count === 1 ? "1 active journey" : `${count} active journeys`;
}

/**
 * The drawer's heading on every view: whose journeys these are, how many are
 * still running, and — away from the list — the way back to it, named as such.
 * A divider closes it off from the view below.
 */
export function DrawerHeader({
  applicantName,
  activeCount,
  onBack,
  action,
}: DrawerHeaderProps) {
  const heading = (
    <Stack gap={0} style={{ minWidth: 0 }}>
      <Title order={4} lineClamp={1}>
        {applicantName}
      </Title>
      <Text size="xs" c="dimmed">
        {onBack ? "Back to all journeys" : "All journeys"}
      </Text>
    </Stack>
  );
  const status = activeLine(activeCount);

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" wrap="nowrap" gap="md">
        {onBack ? (
          <UnstyledButton
            onClick={onBack}
            className={classes.backLink}
            aria-label={`Back to all of ${applicantName}'s journeys`}
          >
            <Group gap="xs" wrap="nowrap">
              <CaretLeftIcon size={16} aria-hidden />
              {heading}
            </Group>
          </UnstyledButton>
        ) : (
          heading
        )}
        <Group gap="sm" wrap="nowrap" style={{ flexShrink: 0 }}>
          {status ? (
            <Text size="sm" c="dimmed">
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
