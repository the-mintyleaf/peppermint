"use client";

import { useState } from "react";
import { Button } from "@peppermint/ui";
import { AirplaneTakeoffIcon } from "@phosphor-icons/react/dist/csr/AirplaneTakeoff";
// Concrete-file import (not the `applicant-journeys` barrel) — that barrel's
// forms import `applicants` hooks, so a barrel import here would close a cycle.
import { ApplicantJourneyDrawer } from "@/modules/admin/applicant-journeys/_shared/ApplicantJourneyDrawer";
import type { OpenJourneysButtonProps } from "./OpenJourneysButton.types";
import { applicantDisplayName } from "../../../../applicants.labels";

/**
 * The row's way into the applicant's journeys: a labelled button, not a bare
 * icon — "Journey" says what opens. One drawer covers every case: no journey
 * yet (it says so and starts one in place), one journey (opens on it and its
 * checklist), or several (a list to pick from). The table stays behind it.
 *
 * Not admin-gated: Lead Managers work journeys too.
 */
export function OpenJourneysButton({ applicant }: OpenJourneysButtonProps) {
  // Mounted on first click only, then kept so the drawer can animate closed.
  const [mounted, setMounted] = useState(false);
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button
        variant="subtle"
        size="compact-xs"
        color="gray"
        leftSection={<AirplaneTakeoffIcon size={14} aria-hidden />}
        aria-label={`Applicant journey for ${applicantDisplayName(applicant)}`}
        onClick={() => {
          setMounted(true);
          setOpened(true);
        }}
      >
        Journey
      </Button>
      {mounted ? (
        <ApplicantJourneyDrawer
          applicantId={applicant.id}
          opened={opened}
          onClose={() => setOpened(false)}
        />
      ) : null}
    </>
  );
}
