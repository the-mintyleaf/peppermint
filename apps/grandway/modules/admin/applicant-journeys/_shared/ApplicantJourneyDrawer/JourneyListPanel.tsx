"use client";

import { Button, Divider, Group, Stack, Text, Title } from "@peppermint/ui";
import { AirplaneTakeoffIcon } from "@phosphor-icons/react/dist/csr/AirplaneTakeoff";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import type { Checklist } from "@/modules/admin/checklists/checklists.types";
import { ENDED_JOURNEY_STAGES } from "../../applicantJourneys.params";
import type { ApplicantJourney } from "../../applicantJourneys.types";
import { JourneyCard } from "./JourneyCard";

interface JourneyListPanelProps {
  applicantName: string;
  journeys: ApplicantJourney[];
  /** Active checklists, matched to journeys by `journey`. */
  checklists: Checklist[];
  truncated: boolean;
  onOpen: (journeyId: string) => void;
  onAdd: () => void;
}

/** Nothing started yet: say so, say what a journey is, offer the one next step. */
function NoJourneys({
  applicantName,
  onAdd,
}: Pick<JourneyListPanelProps, "applicantName" | "onAdd">) {
  return (
    <Stack align="center" gap="sm" py="xl" ta="center">
      <AirplaneTakeoffIcon size={32} aria-hidden />
      <Text fw={600}>No journey started yet</Text>
      <Text size="sm" c="dimmed" maw={360}>
        {applicantName} doesn&apos;t have a journey yet. A journey is one study
        plan — where they&apos;re going, and the checklist of steps to get
        there.
      </Text>
      <Button leftSection={<PlusIcon size={16} aria-hidden />} onClick={onAdd}>
        Start a journey
      </Button>
    </Stack>
  );
}

/** Every journey this applicant has, open ones first, each with its checklist progress. */
export function JourneyListPanel({
  applicantName,
  journeys,
  checklists,
  truncated,
  onOpen,
  onAdd,
}: JourneyListPanelProps) {
  if (journeys.length === 0) {
    return <NoJourneys applicantName={applicantName} onAdd={onAdd} />;
  }

  const open = journeys.filter((j) => !ENDED_JOURNEY_STAGES.has(j.stage));
  const ended = journeys.filter((j) => ENDED_JOURNEY_STAGES.has(j.stage));
  const renderCards = (items: ApplicantJourney[]) =>
    items.map((journey) => (
      <JourneyCard
        key={journey.id}
        journey={journey}
        checklist={checklists.find((c) => c.journey === journey.id)}
        onOpen={() => onOpen(journey.id)}
      />
    ));

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="nowrap">
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Title order={4}>{applicantName}</Title>
          <Text size="xs" c="dimmed">
            {journeys.length === 1
              ? "1 journey"
              : `${journeys.length} journeys`}
          </Text>
        </Stack>
        <Button
          size="xs"
          leftSection={<PlusIcon size={14} aria-hidden />}
          onClick={onAdd}
          style={{ flexShrink: 0 }}
        >
          Add journey
        </Button>
      </Group>
      <Stack gap="xs">{renderCards(open)}</Stack>
      {ended.length > 0 ? (
        <>
          <Divider label="Ended" labelPosition="left" />
          <Stack gap="xs">{renderCards(ended)}</Stack>
        </>
      ) : null}
      {truncated ? (
        <Text size="xs" c="dimmed" ta="center">
          Showing the {journeys.length} most recent journeys — the rest are on
          the applicant&apos;s profile.
        </Text>
      ) : null}
    </Stack>
  );
}
