"use client";

import { Button, Group, Paper, SimpleGrid, Stack, Text } from "@peppermint/ui";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { ProfileField } from "@/components/profile";
import { STUDY_LEVEL_LABELS } from "../../applicantJourneys.labels";
import type { JourneySummaryProps } from "./JourneySummary.types";

/**
 * The journey's plan at a glance, in one card: what and where they'll study,
 * when, how it's paid for, and any notes. Always visible (never behind a toggle) so the
 * operator doesn't have to go looking for the facts the checklist is about.
 */
export function JourneySummary({ journey, onEdit }: JourneySummaryProps) {
  // Only the detail shape carries notes; list rows don't.
  const notes = "notes" in journey ? journey.notes : "";
  const budget = journey.budget_amount
    ? `${journey.budget_amount} ${journey.budget_currency}`.trim()
    : null;

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Group justify="space-between" wrap="nowrap">
          <Text component="h3" size="sm" fw={700}>
            Journey details
          </Text>
          {onEdit ? (
            <Button
              size="compact-xs"
              variant="subtle"
              leftSection={<PencilSimpleIcon size={12} aria-hidden />}
              onClick={onEdit}
            >
              Edit
            </Button>
          ) : null}
        </Group>
        <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="md" verticalSpacing="sm">
          <ProfileField
            label="Institution"
            value={journey.target_institution_name}
          />
          <ProfileField label="Program" value={journey.target_program_name} />
          <ProfileField
            label="Study level"
            value={
              journey.study_level
                ? STUDY_LEVEL_LABELS[journey.study_level]
                : null
            }
          />
          <ProfileField label="Field of study" value={journey.field_of_study} />
          <ProfileField label="Intake" value={journey.preferred_intake} />
          <ProfileField
            label="Budget"
            value={
              budget
                ? `${budget}${journey.scholarship_interest ? " · wants scholarships" : ""}`
                : journey.scholarship_interest
                  ? "Wants scholarships"
                  : null
            }
          />
        </SimpleGrid>
        {notes ? <ProfileField label="Notes" value={notes} /> : null}
      </Stack>
    </Paper>
  );
}
