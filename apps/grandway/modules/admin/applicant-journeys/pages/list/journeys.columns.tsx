"use client";

import Link from "next/link";
import { Group, Text } from "@peppermint/ui";
import type { DataTableShellColumn } from "@peppermint/admin";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { GlobeIcon } from "@phosphor-icons/react/dist/csr/Globe";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { CalendarBlankIcon } from "@phosphor-icons/react/dist/csr/CalendarBlank";
import { FlagIcon } from "@phosphor-icons/react/dist/csr/Flag";
import {
  STAGE_LABELS,
  STUDY_LEVEL_LABELS,
  journeyApplicantName,
} from "../../applicantJourneys.labels";
import type { ApplicantJourney } from "../../applicantJourneys.types";
import { JourneyRowActionsMenu } from "./components/JourneyRowActionsMenu";
import { JourneyStageSwitch } from "./components/JourneyStageSwitch";
import { OpenChecklistButton } from "./components/OpenChecklistButton";

interface JourneysColumnsOptions {
  onViewDetails: (journey: ApplicantJourney) => void;
}

/**
 * Column-level `filter` on `stage` — the shell's own filter-picker +
 * active-filter chip bar (already wired to server-side refetch) — is the
 * mechanism for the "plain stage filter Select" confirmed via
 * `/design-decisions`. `target_country` carries no column filter: the country
 * tabs (`JourneyWorklist.hooks.ts`) own that same server param, and two
 * controls writing one filter would silently overwrite each other. `applicant`
 * isn't a column filter either since it arrives only as a deep-link
 * (`?applicant=`, see `JourneyWorklist.tsx`'s `forceFilters`).
 */
export function getJourneysColumns({
  onViewDetails,
}: JourneysColumnsOptions): DataTableShellColumn<ApplicantJourney>[] {
  return [
    {
      accessor: "applicant.full_name",
      title: "Applicant",
      icon: UserIcon,
      render: (journey: ApplicantJourney) => (
        <Text
          size="xs"
          fw={500}
          component={Link}
          href={`/admin/applicants/${journey.applicant.id}`}
        >
          {journeyApplicantName(journey)}
        </Text>
      ),
    },
    {
      accessor: "target_country",
      title: "Target country",
      icon: GlobeIcon,
      render: (journey: ApplicantJourney) => (
        <Text size="xs" c={journey.target_country ? undefined : "dimmed"}>
          {journey.target_country || "—"}
        </Text>
      ),
    },
    {
      accessor: "study_level",
      title: "Study level",
      icon: GraduationCapIcon,
      render: (journey: ApplicantJourney) => (
        <Text size="xs" c={journey.study_level ? undefined : "dimmed"}>
          {journey.study_level ? STUDY_LEVEL_LABELS[journey.study_level] : "—"}
        </Text>
      ),
    },
    {
      accessor: "preferred_intake",
      title: "Intake",
      icon: CalendarBlankIcon,
      render: (journey: ApplicantJourney) => (
        <Text size="xs" c={journey.preferred_intake ? undefined : "dimmed"}>
          {journey.preferred_intake || "—"}
        </Text>
      ),
    },
    {
      // Interactive inline switch (not a read-only badge) — picking a stage
      // inline-confirms and mutates in place; Defer/Close/Reopen open their
      // structured modals from the switch.
      accessor: "stage",
      title: "Stage",
      icon: FlagIcon,
      width: 300,
      filter: {
        type: "select",
        options: Object.entries(STAGE_LABELS).map(([value, label]) => ({
          value,
          label,
        })),
      },
      render: (journey: ApplicantJourney) => (
        <JourneyStageSwitch journey={journey} />
      ),
    },
    {
      accessor: "actions",
      title: "",
      textAlign: "right",
      render: (journey: ApplicantJourney) => (
        <Group gap={4} justify="flex-end" wrap="nowrap">
          {/* Quick checklist access only while the journey is in Profile Building */}
          {journey.stage === "profile_building" ? (
            <OpenChecklistButton journey={journey} />
          ) : null}
          <JourneyRowActionsMenu
            journey={journey}
            onViewDetails={onViewDetails}
          />
        </Group>
      ),
    },
  ];
}
