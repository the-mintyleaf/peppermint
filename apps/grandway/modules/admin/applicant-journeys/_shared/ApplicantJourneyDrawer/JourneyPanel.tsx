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
import { ProfileSection } from "@/components/profile";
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
 * One journey, read top to bottom: the journey itself (where to, intake,
 * stage) as the one main heading, then three titled sections split by
 * dividers — Journey details, Checklist (the actual work), and a link to the
 * profile for offers, files and history.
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

      <Divider />
      <JourneySummary journey={journey} onEdit={() => setEditing(true)} />

      <Divider />
      <JourneyChecklistPanel journey={journey} />

      <Divider />
      <ProfileSection title="On the applicant's profile">
        <Anchor
          size="sm"
          component={Link}
          href={journeyWorkspaceHref(journey.applicant.id, journey.id)}
        >
          <Group gap={4} wrap="nowrap">
            Offers, files and history
            <ArrowSquareOutIcon size={13} aria-hidden />
          </Group>
        </Anchor>
      </ProfileSection>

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
