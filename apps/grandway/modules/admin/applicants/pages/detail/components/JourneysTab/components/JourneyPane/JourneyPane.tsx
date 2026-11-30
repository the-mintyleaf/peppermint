"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Center,
  Collapse,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { SealCheckIcon } from "@phosphor-icons/react/dist/csr/SealCheck";

import { QueryErrorState } from "@/components/QueryErrorState";
import type { JourneySection } from "@/lib/applicantLinks";
import { useJourneyDetail } from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import { JourneyChecklistPanel } from "@/modules/admin/applicant-journeys/pages/detail/components/JourneyChecklistPanel";
import { JourneyHistoryPanel } from "@/modules/admin/applicant-journeys/pages/detail/components/JourneyHistoryPanel";
import { JourneyOverviewPanel } from "@/modules/admin/applicant-journeys/pages/detail/components/JourneyOverviewPanel";
import { JourneyStageSwitch } from "@/modules/admin/applicant-journeys/pages/list/components/JourneyStageSwitch";
import { FilesPanel } from "@/modules/admin/uploaded-files/_shared/FilesPanel";

import type { JourneyPaneProps } from "./JourneyPane.types";

/**
 * One journey with everything it owns: its stage (with Defer, Close and
 * Reopen inside the switch), then its worklist, offers, files and history
 * behind a section switch, so a long worklist never pushes the rest out of
 * reach. Reads the journey's detail, which the stage switch, the worklist
 * panel and Edit all need.
 */
export function JourneyPane({
  journeyId,
  worklist,
  section,
  onSectionChange,
  onEdit,
  renderOffers,
  onRecordOffer,
  offerCount,
}: JourneyPaneProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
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

  const subtitle = [
    journey.target_institution_name,
    journey.target_program_name,
    journey.preferred_intake,
  ]
    .filter(Boolean)
    .join(" · ");
  const sections: { value: JourneySection; label: string }[] = [
    {
      value: "worklist",
      label: worklist
        ? `Worklist ${worklist.progress.resolved}/${worklist.progress.total}`
        : "Worklist",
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
            {subtitle || "Objective not detailed yet"}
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
          <Button
            size="xs"
            variant="subtle"
            leftSection={<PencilSimpleIcon size={14} aria-hidden />}
            onClick={() => onEdit(journey.id)}
          >
            Edit journey
          </Button>
        </Group>
      </Group>

      <Box>
        <UnstyledButton
          onClick={() => setDetailsOpen((open) => !open)}
          aria-expanded={detailsOpen}
        >
          <Group gap={4}>
            {detailsOpen ? (
              <CaretDownIcon size={14} aria-hidden />
            ) : (
              <CaretRightIcon size={14} aria-hidden />
            )}
            <Text size="xs" fw={600} c="dimmed">
              Journey details
            </Text>
          </Group>
        </UnstyledButton>
        <Collapse expanded={detailsOpen}>
          <Box pt="sm">
            <JourneyOverviewPanel journey={journey} />
          </Box>
        </Collapse>
      </Box>

      {!journey.target_country ? (
        <Alert color="blue" variant="light" p="sm">
          <Group justify="space-between" gap="sm">
            <Text size="xs">
              This journey has no destination yet. Setting one creates its
              worklist from that country&apos;s template.
            </Text>
            <Button
              size="xs"
              variant="default"
              onClick={() => onEdit(journey.id)}
            >
              Edit journey
            </Button>
          </Group>
        </Alert>
      ) : null}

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
