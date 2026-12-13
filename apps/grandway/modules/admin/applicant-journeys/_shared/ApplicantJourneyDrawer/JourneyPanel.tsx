"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Anchor,
  Center,
  Divider,
  Group,
  Loader,
  Modal,
  Stack,
  Text,
  Title,
} from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { QueryErrorState } from "@/components/QueryErrorState";
import { journeyWorkspaceHref } from "@/lib/applicantLinks";
import {
  useJourneyDetail,
  useUpdateJourney,
} from "../../applicantJourneys.hooks";
import { JourneyForm, toJourneyUpdatePayload } from "../../form/JourneyForm";
import { JourneyChecklistPanel } from "../../pages/detail/components/JourneyChecklistPanel";
import { JourneyStageSwitch } from "../../pages/list/components/JourneyStageSwitch";
import { JourneySummary } from "../JourneySummary";
import type { JourneyPanelProps } from "./ApplicantJourneyDrawer.types";

/**
 * One journey, top to bottom in the order it is read: where to and which
 * stage, the plan, then the checklist that is the actual work. Offers, files
 * and history stay on the applicant's profile, one link away.
 */
export function JourneyPanel({ journeyId }: JourneyPanelProps) {
  const [editing, setEditing] = useState(false);
  const updateMutation = useUpdateJourney(journeyId);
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

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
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
        <JourneyStageSwitch journey={journey} fullWidth={false} />
      </Group>

      <JourneySummary journey={journey} onEdit={() => setEditing(true)} />

      <Divider />
      <JourneyChecklistPanel journey={journey} />

      <Divider />
      <Anchor
        size="xs"
        component={Link}
        href={journeyWorkspaceHref(journey.applicant.id, journey.id)}
        style={{ alignSelf: "flex-start" }}
      >
        <Group gap={4} wrap="nowrap">
          Offers, files and history on the applicant&apos;s profile
          <ArrowSquareOutIcon size={13} aria-hidden />
        </Group>
      </Anchor>

      {/* Edits from the detail fetch, never a list row: PATCH replaces
          `notes`, which the list shape omits. */}
      <Modal
        opened={editing}
        onClose={() => setEditing(false)}
        title="Edit journey"
        size="lg"
      >
        <JourneyForm
          initialValues={journey}
          isLoading={updateMutation.isPending}
          onSubmit={(values) =>
            updateMutation.mutate(toJourneyUpdatePayload(values), {
              onSuccess: () => setEditing(false),
            })
          }
        />
      </Modal>
    </Stack>
  );
}
