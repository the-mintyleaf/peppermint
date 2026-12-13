"use client";

import { useId, useState } from "react";
import {
  Button,
  Collapse,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { ProfileField, ProfileSection } from "@/components/profile";
import { STUDY_LEVEL_LABELS } from "../../applicantJourneys.labels";
import type { JourneySummaryProps } from "./JourneySummary.types";

/**
 * "Journey details" as a titled section (Edit on its heading line), folded to
 * one line of what's on file; "Show all" opens every fact — what and where
 * they'll study, when, how it's paid for, and any notes.
 */
export function JourneySummary({ journey, onEdit }: JourneySummaryProps) {
  const [open, setOpen] = useState(false);
  const regionId = useId();

  // Only the detail shape carries notes; list rows don't.
  const notes = "notes" in journey ? journey.notes : "";
  const budget = journey.budget_amount
    ? `${journey.budget_amount} ${journey.budget_currency}`.trim()
    : null;
  const level = journey.study_level
    ? STUDY_LEVEL_LABELS[journey.study_level]
    : null;
  const preview =
    [journey.target_program_name, journey.target_institution_name, level]
      .filter(Boolean)
      .join(" · ") || "Program and institution not set";

  return (
    <ProfileSection
      title="Journey details"
      action={
        onEdit ? (
          <Button
            size="compact-xs"
            variant="subtle"
            leftSection={<PencilSimpleIcon size={12} aria-hidden />}
            onClick={onEdit}
          >
            Edit
          </Button>
        ) : undefined
      }
    >
      <UnstyledButton
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={regionId}
      >
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text size="sm" truncate>
            {preview}
          </Text>
          <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
            <Text size="xs" fw={600} c="var(--mantine-primary-color-filled)">
              {open ? "Hide" : "Show all"}
            </Text>
            <CaretDownIcon
              size={12}
              aria-hidden
              style={{ transform: open ? "rotate(180deg)" : undefined }}
            />
          </Group>
        </Group>
      </UnstyledButton>

      <Collapse expanded={open}>
        <Stack gap="sm" pt="xs" id={regionId}>
          <SimpleGrid
            cols={{ base: 1, xs: 2 }}
            spacing="md"
            verticalSpacing="sm"
          >
            <ProfileField
              label="Institution"
              value={journey.target_institution_name}
            />
            <ProfileField label="Program" value={journey.target_program_name} />
            <ProfileField label="Study level" value={level} />
            <ProfileField
              label="Field of study"
              value={journey.field_of_study}
            />
            <ProfileField label="Intake" value={journey.preferred_intake} />
            <ProfileField label="Budget" value={budget} />
            <ProfileField
              label="Scholarship"
              value={journey.scholarship_interest ? "Interested" : "Not sought"}
            />
          </SimpleGrid>
          {notes ? <ProfileField label="Notes" value={notes} /> : null}
        </Stack>
      </Collapse>
    </ProfileSection>
  );
}
