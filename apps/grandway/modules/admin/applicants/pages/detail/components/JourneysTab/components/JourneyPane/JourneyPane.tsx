"use client";

import {
  Alert,
  Button,
  Center,
  Divider,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from "@peppermint/ui";
import { SealCheckIcon } from "@phosphor-icons/react/dist/csr/SealCheck";

import { QueryErrorState } from "@/components/QueryErrorState";
import type { JourneySection } from "@/lib/applicantLinks";
import { JourneySummary } from "@/modules/admin/applicant-journeys/_shared/JourneySummary";
import { useJourneyDetail } from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import { OUTCOME_LABELS } from "@/modules/admin/applicant-journeys/applicantJourneys.labels";
import type { ApplicantJourneyDetail } from "@/modules/admin/applicant-journeys/applicantJourneys.types";
import { JourneyChecklistPanel } from "@/modules/admin/applicant-journeys/pages/detail/components/JourneyChecklistPanel";
import { JourneyHistoryPanel } from "@/modules/admin/applicant-journeys/pages/detail/components/JourneyHistoryPanel";
import { JourneyStageSwitch } from "@/modules/admin/applicant-journeys/pages/list/components/JourneyStageSwitch";
import { FilesPanel } from "@/modules/admin/uploaded-files/_shared/FilesPanel";

import type { JourneyPaneProps } from "./JourneyPane.types";

/** How an ended or paused journey stands — said once, under the plan, never hidden. */
function LifecycleNote({ journey }: { journey: ApplicantJourneyDetail }) {
  if (journey.stage === "deferred") {
    return (
      <Alert color="yellow" variant="light" p="sm">
        <Text size="xs">
          Deferred to {journey.deferred_to_intake || "a later intake"}
          {journey.deferment_reason ? ` — ${journey.deferment_reason}` : ""}.
          Reopen it from the stage menu to carry on.
        </Text>
      </Alert>
    );
  }
  if (journey.stage === "completed" || journey.stage === "closed") {
    const outcome = journey.outcome ? OUTCOME_LABELS[journey.outcome] : null;
    return (
      <Alert
        color={journey.stage === "completed" ? "green" : "gray"}
        variant="light"
        p="sm"
      >
        <Text size="xs">
          {journey.stage === "completed" ? "Completed" : "Closed"}
          {outcome ? ` — ${outcome}` : ""}
          {journey.closure_reason ? `: ${journey.closure_reason}` : ""}.
        </Text>
      </Alert>
    );
  }
  return null;
}

/**
 * One journey, read top to bottom and divided into three bands: where to and
 * its stage (the levers beside it); the plan (folded "Journey details") and how
 * it ended if it has; then its
 * checklist, offers, files and history behind one section switch — so a long
 * checklist never pushes the rest out of reach.
 */
export function JourneyPane({
  journeyId,
  checklist,
  section,
  onSectionChange,
  onEdit,
  renderOffers,
  onRecordOffer,
  offerCount,
}: JourneyPaneProps) {
  const {
    data: journey,
    isLoading,
    isError,
    isRefetching,
    refetch,
  } = useJourneyDetail(journeyId);

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader size="sm" aria-label="Loading the journey" />
      </Center>
    );
  }
  if (isError || !journey) {
    return (
      <QueryErrorState
        message="Couldn't load this journey."
        onRetry={() => refetch()}
        isRetrying={isRefetching}
      />
    );
  }

  const sections: { value: JourneySection; label: string }[] = [
    {
      value: "worklist",
      label: checklist
        ? `Checklist ${checklist.progress.resolved}/${checklist.progress.total}`
        : "Checklist",
    },
    {
      value: "offers",
      label: offerCount !== undefined ? `Offers ${offerCount}` : "Offers",
    },
    { value: "files", label: "Files" },
    { value: "history", label: "History" },
  ];

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Title order={3} size="h4">
            {journey.target_country || "Destination not decided"}
          </Title>
          <Text size="xs" c="dimmed">
            {journey.preferred_intake
              ? `Intake ${journey.preferred_intake}`
              : "Intake not set"}
          </Text>
        </Stack>
        <Group gap="xs" wrap="wrap">
          <JourneyStageSwitch journey={journey} fullWidth={false} />
          {onRecordOffer ? (
            <Button
              size="xs"
              variant="default"
              leftSection={<SealCheckIcon size={14} aria-hidden />}
              onClick={() => onRecordOffer(journey)}
            >
              Record offer
            </Button>
          ) : null}
        </Group>
      </Group>

      <Divider />
      <JourneySummary journey={journey} onEdit={() => onEdit(journey.id)} />
      <LifecycleNote journey={journey} />

      <Divider />
      <SegmentedControl
        size="xs"
        value={section}
        onChange={(value) => onSectionChange(value as JourneySection)}
        data={sections}
        style={{ alignSelf: "flex-start" }}
        aria-label="Journey section"
      />

      {section === "worklist" ? (
        <JourneyChecklistPanel journey={journey} />
      ) : null}
      {section === "offers" ? renderOffers(journey) : null}
      {section === "files" ? (
        <FilesPanel scope={{ journey: journey.id }} />
      ) : null}
      {section === "history" ? (
        <JourneyHistoryPanel journeyId={journey.id} />
      ) : null}
    </Stack>
  );
}
