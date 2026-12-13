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
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { ProfileField } from "@/components/profile";
import { STUDY_LEVEL_LABELS } from "../../applicantJourneys.labels";
import type { JourneySummaryProps } from "./JourneySummary.types";

/**
 * The journey's plan, folded by default: a "Journey details" heading with one
 * line of what's on file, opening to every fact — what and where they'll
 * study, when, how it's paid for, and any notes. Folded, so the checklist
 * below stays the first thing worked; one click when the facts are needed.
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
    <Stack gap="sm">
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <UnstyledButton
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={regionId}
          style={{ minWidth: 0 }}
        >
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {open ? (
              <CaretDownIcon size={14} aria-hidden style={{ marginTop: 3 }} />
            ) : (
              <CaretRightIcon size={14} aria-hidden style={{ marginTop: 3 }} />
            )}
            <Stack gap={0} style={{ minWidth: 0 }}>
              <Text component="h3" size="sm" fw={700}>
                Journey details
              </Text>
              {open ? null : (
                <Text size="xs" c="dimmed" truncate>
                  {preview}
                </Text>
              )}
            </Stack>
          </Group>
        </UnstyledButton>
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

      <Collapse expanded={open}>
        <Stack gap="sm" pl="lg" id={regionId}>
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
    </Stack>
  );
}
