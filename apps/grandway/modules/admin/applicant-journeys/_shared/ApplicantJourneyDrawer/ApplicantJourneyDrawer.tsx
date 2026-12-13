"use client";

import { useState } from "react";
import {
  Button,
  Center,
  Drawer,
  Loader,
  Stack,
  Text,
  Title,
} from "@peppermint/ui";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";

import { QueryErrorState } from "@/components/QueryErrorState";
// Concrete-file imports, never the `applicants` / `checklists` barrels (cycle).
import { useApplicantDetail } from "@/modules/admin/applicants/applicants.hooks";
import { useChecklistsList } from "@/modules/admin/checklists/checklists.hooks";
import { applicantWorklistListParams } from "@/modules/admin/checklists/checklists.params";

import { useJourneyList } from "../../applicantJourneys.hooks";
import type { ApplicantJourney } from "../../applicantJourneys.types";
import { AddJourneyForm } from "../../form/AddJourneyForm";
import {
  applicantJourneysListParams,
  TERMINAL_JOURNEY_STAGES,
} from "../../applicantJourneys.params";
import type {
  ApplicantJourneyDrawerProps,
  DrawerBodyProps,
  DrawerView,
} from "./ApplicantJourneyDrawer.types";
import classes from "./ApplicantJourneyDrawer.module.css";
import { DrawerHeader } from "./DrawerHeader";
import { JourneyListPanel } from "./JourneyListPanel";
import { JourneyPanel } from "./JourneyPanel";

/**
 * Where the drawer lands when nothing has been picked: a journey it was
 * opened on; the only journey, when there is exactly one (the common case,
 * one click saved); otherwise the list — which, with no journeys, is the
 * "start a journey" empty state.
 */
function landingView(
  journeys: ApplicantJourney[],
  journeyId: string | undefined,
): DrawerView {
  if (journeyId) return { kind: "journey", id: journeyId };
  if (journeys.length === 1) return { kind: "journey", id: journeys[0].id };
  return { kind: "list" };
}

function DrawerBody({
  applicantId,
  journeyId,
  view,
  onViewChange,
}: DrawerBodyProps) {
  const list = useJourneyList(applicantJourneysListParams(applicantId));
  const checklists = useChecklistsList(
    applicantWorklistListParams(applicantId),
  );
  const applicant = useApplicantDetail(applicantId);

  const journeys = list.data?.data ?? [];
  // A known journey doesn't wait on the list.
  const current: DrawerView | null =
    view ?? (journeyId || list.data ? landingView(journeys, journeyId) : null);

  if (!current && list.isError) {
    return (
      <QueryErrorState
        message="Couldn't load this applicant's journeys."
        onRetry={() => list.refetch()}
        isRetrying={list.isRefetching}
      />
    );
  }
  if (!current) {
    return (
      <Center py="xl">
        <Loader size="sm" aria-label="Loading journeys" />
      </Center>
    );
  }

  const applicantName =
    applicant.data?.full_name ??
    journeys[0]?.applicant.full_name ??
    "This applicant";
  // From an empty list, Add has its own Cancel — "All journeys" would lead nowhere.
  const backToList =
    current.kind === "journey" ||
    (current.kind === "add" && journeys.length > 0);

  return (
    <Stack gap="md">
      <DrawerHeader
        applicantName={applicantName}
        activeCount={
          list.data
            ? journeys.filter((j) => !TERMINAL_JOURNEY_STAGES.has(j.stage))
                .length
            : null
        }
        onBack={backToList ? () => onViewChange({ kind: "list" }) : undefined}
        action={
          current.kind === "list" && journeys.length > 0 ? (
            <Button
              size="xs"
              leftSection={<PlusIcon size={14} aria-hidden />}
              onClick={() => onViewChange({ kind: "add" })}
            >
              Add journey
            </Button>
          ) : undefined
        }
      />

      {current.kind === "list" ? (
        list.isError ? (
          <QueryErrorState
            message="Couldn't load this applicant's journeys."
            onRetry={() => list.refetch()}
            isRetrying={list.isRefetching}
          />
        ) : !list.data ? (
          <Center py="xl">
            <Loader size="sm" aria-label="Loading journeys" />
          </Center>
        ) : (
          <JourneyListPanel
            applicantName={applicantName}
            journeys={journeys}
            checklists={(checklists.data?.data ?? []).filter(
              (c) => c.status === "active",
            )}
            truncated={(list.data.meta.total ?? 0) > journeys.length}
            onOpen={(id) => onViewChange({ kind: "journey", id })}
            onAdd={() => onViewChange({ kind: "add" })}
          />
        )
      ) : null}

      {current.kind === "add" ? (
        <Stack gap="md">
          <Stack gap={2}>
            <Title order={5}>Add a journey</Title>
            <Text size="xs" c="dimmed">
              Only the destination and checklist matter now — the rest can wait.
            </Text>
          </Stack>
          <AddJourneyForm
            applicantId={applicantId}
            onCancel={() => onViewChange({ kind: "list" })}
            // Straight into what was just made — its checklist is the next job.
            onAdded={({ journey }) =>
              onViewChange({ kind: "journey", id: journey.id })
            }
          />
        </Stack>
      ) : null}

      {current.kind === "journey" ? (
        <JourneyPanel key={current.id} journeyId={current.id} />
      ) : null}
    </Stack>
  );
}

/**
 * The applicant's journeys as a side surface: what they are, where each one
 * stands, and its checklist — worked without leaving the page behind it.
 * Opened from the applicants list ("Journey") and from a journeys-list row.
 * With no journey yet it says so and starts one in place; a new journey opens
 * straight on its checklist.
 *
 * A closed Mantine drawer renders no children, so mounting it costs nothing:
 * the queries run on first open and React Query keeps them for the next.
 */
export function ApplicantJourneyDrawer({
  applicantId,
  journeyId,
  opened,
  onClose,
}: ApplicantJourneyDrawerProps) {
  const [view, setView] = useState<DrawerView | null>(null);

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      // Back to the landing only once the drawer is gone — resetting on close
      // would swap the panel under the exit animation.
      onExitTransitionEnd={() => setView(null)}
      position="right"
      size="lg"
      title={
        <Text component="h2" size="sm" fw={700} tt="uppercase">
          Applicant journey
        </Text>
      }
      // A full-width rule under the title — the body's own padding would inset
      // a divider placed inside it.
      classNames={{ header: classes.drawerHeader }}
    >
      <DrawerBody
        applicantId={applicantId}
        journeyId={journeyId}
        view={view}
        onViewChange={setView}
      />
    </Drawer>
  );
}
