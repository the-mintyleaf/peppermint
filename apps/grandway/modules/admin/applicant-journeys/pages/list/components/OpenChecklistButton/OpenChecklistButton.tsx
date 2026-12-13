"use client";

import { useState } from "react";
import { ActionIcon, Tooltip } from "@peppermint/ui";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ApplicantJourneyDrawer } from "../../../../_shared/ApplicantJourneyDrawer";
import type { OpenChecklistButtonProps } from "./OpenChecklistButton.types";

/**
 * Opens a journeys-list row's checklist beside the table, in the applicant
 * journey drawer landed on this journey — its checklist to tick, or, when it
 * has none yet, the chooser to set one up. No navigation either way, so the
 * board and its filters stay put.
 */
export function OpenChecklistButton({ journey }: OpenChecklistButtonProps) {
  // Mounted on first click only, then kept so the drawer can animate closed.
  const [mounted, setMounted] = useState(false);
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Tooltip label="Open checklist" withArrow>
        <ActionIcon
          variant="subtle"
          size="sm"
          color="gray"
          aria-label={`Open checklist for ${journey.applicant.full_name}`}
          onClick={() => {
            setMounted(true);
            setOpened(true);
          }}
        >
          <ListChecksIcon size={16} aria-hidden />
        </ActionIcon>
      </Tooltip>
      {mounted ? (
        <ApplicantJourneyDrawer
          applicantId={journey.applicant.id}
          journeyId={journey.id}
          opened={opened}
          onClose={() => setOpened(false)}
        />
      ) : null}
    </>
  );
}
