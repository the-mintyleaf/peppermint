"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  Badge,
  Button,
  Divider,
  Group,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
} from "@peppermint/ui";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";

import {
  STAGE_COLORS,
  STAGE_LABELS,
} from "@/modules/admin/applicant-journeys/applicantJourneys.labels";
import { ENDED_JOURNEY_STAGES } from "@/modules/admin/applicant-journeys/applicantJourneys.params";
import type { ApplicantJourney } from "@/modules/admin/applicant-journeys/applicantJourneys.types";

import classes from "../../JourneysTab.module.css";
import type {
  JourneyRailItemProps,
  JourneyRailProps,
} from "./JourneyRail.types";

/** Search appears only once the list is long enough to need it. */
const SEARCH_FROM = 7;

function matches(journey: ApplicantJourney, query: string): boolean {
  return [
    journey.target_country,
    journey.target_institution_name,
    journey.target_program_name,
    journey.preferred_intake,
  ].some((field) => field?.toLowerCase().includes(query));
}

/**
 * The applicant's journeys, one row each, open ones first and ended ones
 * below a divider. Picking one opens it beside the rail. Rows are real
 * buttons in a list; the open one is `aria-current`.
 */
export function JourneyRail({
  applicantId,
  journeys,
  checklists,
  awaitingReply,
  selectedId,
  truncated,
  onSelect,
  onCreate,
}: JourneyRailProps) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();

  const { open, ended } = useMemo(() => {
    const shown = query ? journeys.filter((j) => matches(j, query)) : journeys;
    return {
      open: shown.filter((j) => !ENDED_JOURNEY_STAGES.has(j.stage)),
      ended: shown.filter((j) => ENDED_JOURNEY_STAGES.has(j.stage)),
    };
  }, [journeys, query]);

  const checklistFor = (journeyId: string) =>
    checklists.find((w) => w.journey === journeyId);
  const renderItems = (items: ApplicantJourney[]) => (
    <ul className={classes.railList}>
      {items.map((journey) => (
        <li key={journey.id}>
          <JourneyRailItem
            journey={journey}
            checklist={checklistFor(journey.id)}
            awaitingReply={awaitingReply?.has(journey.id) ?? false}
            selected={journey.id === selectedId}
            onSelect={() => onSelect(journey.id)}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <Stack gap="sm">
      <Group justify="space-between" wrap="nowrap">
        <Text size="xs" c="dimmed">
          {journeys.length === 1 ? "1 journey" : `${journeys.length} journeys`}
        </Text>
        <Button
          size="xs"
          leftSection={<PlusIcon size={14} aria-hidden />}
          onClick={onCreate}
        >
          Add journey
        </Button>
      </Group>
      {journeys.length >= SEARCH_FROM ? (
        <TextInput
          size="xs"
          placeholder="Search journeys"
          aria-label="Search journeys"
          leftSection={<MagnifyingGlassIcon size={14} aria-hidden />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
      ) : null}
      {open.length === 0 && ended.length === 0 ? (
        <Text size="xs" c="dimmed">
          No journeys match &ldquo;{search}&rdquo;
          {truncated ? ` among the ${journeys.length} most recent` : ""}.
        </Text>
      ) : null}
      <div className={classes.railScroll}>
        {open.length > 0 ? renderItems(open) : null}
        {ended.length > 0 ? (
          <>
            <Divider label="Ended" labelPosition="left" my="xs" />
            {renderItems(ended)}
          </>
        ) : null}
      </div>
      {truncated ? (
        <Text size="xs" c="dimmed">
          Showing the {journeys.length} most recent journeys.{" "}
          <Anchor
            size="xs"
            component={Link}
            href={`/admin/applicant-journeys?applicant=${applicantId}`}
          >
            See all journeys
          </Anchor>
        </Text>
      ) : null}
    </Stack>
  );
}

function JourneyRailItem({
  journey,
  checklist,
  awaitingReply,
  selected,
  onSelect,
}: JourneyRailItemProps) {
  const ended = ENDED_JOURNEY_STAGES.has(journey.stage);
  const target =
    journey.target_institution_name ||
    journey.target_program_name ||
    "Not detailed yet";
  const progress = checklist
    ? `Checklist ${checklist.progress.resolved}/${checklist.progress.total}`
    : "No checklist yet";

  return (
    <UnstyledButton
      className={classes.railItem}
      aria-current={selected ? "true" : undefined}
      onClick={onSelect}
    >
      <Stack gap={2}>
        <Group gap={6} wrap="nowrap" justify="space-between">
          <Text size="sm" fw={600} truncate>
            {journey.target_country || "Destination not decided"}
          </Text>
          <Badge size="xs" variant="light" color={STAGE_COLORS[journey.stage]}>
            {STAGE_LABELS[journey.stage]}
          </Badge>
        </Group>
        <Text size="xs" c="dimmed" truncate>
          {target}
        </Text>
        <Text size="xs" c="dimmed" truncate>
          {[journey.preferred_intake, ended ? null : progress]
            .filter(Boolean)
            .join(" · ") || "Intake not set"}
        </Text>
        {awaitingReply ? (
          <Badge size="xs" variant="light" color="orange" w="fit-content">
            Offer awaiting reply
          </Badge>
        ) : null}
      </Stack>
    </UnstyledButton>
  );
}
