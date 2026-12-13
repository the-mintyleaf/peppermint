"use client";

import {
  Badge,
  Group,
  Paper,
  Progress,
  Stack,
  Text,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import type { Checklist } from "@/modules/admin/checklists/checklists.types";
import { STAGE_COLORS, STAGE_LABELS } from "../../applicantJourneys.labels";
import type { ApplicantJourney } from "../../applicantJourneys.types";
import classes from "./JourneyCard.module.css";

/** One journey: where to, how far along its stages, how far through its checklist. */
export function JourneyCard({
  journey,
  checklist,
  onOpen,
}: {
  journey: ApplicantJourney;
  checklist: Checklist | undefined;
  onOpen: () => void;
}) {
  const destination = journey.target_country || "Destination not decided";
  const plan = [
    journey.target_program_name,
    journey.target_institution_name,
    journey.preferred_intake,
  ]
    .filter(Boolean)
    .join(" · ");
  const progress = checklist?.progress;
  const pct =
    progress && progress.total > 0
      ? Math.round((progress.resolved / progress.total) * 100)
      : 0;

  return (
    <UnstyledButton
      onClick={onOpen}
      className={classes.trigger}
      aria-label={`Open journey: ${destination}`}
    >
      <Paper withBorder radius="md" p="sm" className={classes.card}>
        <Group wrap="nowrap" gap="sm">
          <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
            <Group gap="xs" wrap="nowrap" justify="space-between">
              <Text size="sm" fw={600} truncate>
                {destination}
              </Text>
              <Badge
                size="xs"
                variant="light"
                color={STAGE_COLORS[journey.stage]}
              >
                {STAGE_LABELS[journey.stage]}
              </Badge>
            </Group>
            <Text size="xs" c="dimmed" truncate>
              {plan || "Program and intake not set"}
            </Text>
            {progress ? (
              <>
                <Progress
                  value={pct}
                  size="xs"
                  color={pct === 100 ? "green" : "blue"}
                  aria-label={`Checklist ${pct}% done`}
                />
                <Text size="xs" c="dimmed">
                  Checklist: {progress.resolved} of {progress.total} done
                </Text>
              </>
            ) : (
              <Text size="xs" c="dimmed">
                No checklist yet — open to choose one
              </Text>
            )}
          </Stack>
          <CaretRightIcon size={14} aria-hidden />
        </Group>
      </Paper>
    </UnstyledButton>
  );
}
