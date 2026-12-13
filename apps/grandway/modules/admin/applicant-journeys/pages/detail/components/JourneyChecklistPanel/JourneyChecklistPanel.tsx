"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Center, Loader, Paper, Stack, Text } from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ProfilePanelHeader } from "@/components/profile";
import { QueryErrorState } from "@/components/QueryErrorState";
// Concrete-file / deep imports of the `checklists` module, never its barrel —
// the checklist, its tickable items and the progress card already live there,
// so the journey surfaces them rather than rebuilding.
import { WorklistProgressCard } from "@/modules/admin/checklists/_shared/WorklistProgressCard";
import {
  useChecklistDetail,
  useChecklistsList,
} from "@/modules/admin/checklists/checklists.hooks";
import { AddChecklistItemModal } from "@/modules/admin/checklists/pages/detail/components/AddChecklistItemModal";
import { ChecklistItemsList } from "@/modules/admin/checklists/pages/detail/components/ChecklistItemsList";
import { journeyChecklistListParams } from "../../../../applicantJourneys.checklist";
import { SetUpChecklistForm } from "../../../../form/SetUpChecklistForm";
import type { JourneyChecklistPanelProps } from "./JourneyChecklistPanel.types";

function progressLine(resolved: number, total: number): string {
  if (total === 0) return "No steps yet — add the first one";
  return `${resolved} of ${total} ${total === 1 ? "step" : "steps"} done`;
}

/**
 * The journey's checklist, worked in place — the same surface in the applicant
 * journey drawer and on the applicant's Journeys tab. Progress first, then the
 * steps (the `checklists` module's own `ChecklistItemsList`, so ticking here
 * and on the full page is one flow). A journey with no checklist gets the
 * chooser inline — no extra dialog between "there is none" and "set one up".
 *
 * The header renders in every state, so loading and error still say what the
 * panel is for.
 */
export function JourneyChecklistPanel({ journey }: JourneyChecklistPanelProps) {
  const [addOpen, setAddOpen] = useState(false);
  const listQuery = useChecklistsList(journeyChecklistListParams(journey.id));
  const checklistRow = listQuery.data?.data[0] ?? null;
  const detailQuery = useChecklistDetail(checklistRow?.id ?? null);

  const checklist = detailQuery.data;
  // Two chained fetches, one spinner: "loading" spans both rather than
  // flashing the set-up form in between.
  const isLoading =
    listQuery.isLoading || (checklistRow !== null && detailQuery.isLoading);

  return (
    <Stack gap="md">
      <ProfilePanelHeader
        title={checklist ? checklist.title : "Checklist"}
        description={
          checklist
            ? progressLine(
                checklist.progress.resolved,
                checklist.progress.total,
              )
            : "The steps to follow on this journey"
        }
        action={
          checklist ? (
            <>
              <Button
                size="xs"
                variant="subtle"
                component={Link}
                href={`/admin/checklists/${checklist.id}`}
                rightSection={<ArrowSquareOutIcon size={14} aria-hidden />}
              >
                Full page
              </Button>
              <Button
                size="xs"
                variant="light"
                leftSection={<PlusIcon size={14} aria-hidden />}
                onClick={() => setAddOpen(true)}
              >
                Add item
              </Button>
            </>
          ) : undefined
        }
      />

      {isLoading ? (
        <Center py="md">
          <Loader size="sm" aria-label="Loading checklist" />
        </Center>
      ) : listQuery.isError ? (
        <QueryErrorState
          message="Couldn't load the checklist."
          onRetry={() => listQuery.refetch()}
          isRetrying={listQuery.isRefetching}
        />
      ) : !checklistRow ? (
        <Paper withBorder radius="md" p="md">
          <Stack gap="md">
            <Text size="sm">
              This journey doesn&apos;t have a checklist yet. Pick one to start
              tracking what&apos;s needed.
            </Text>
            <SetUpChecklistForm journey={journey} />
          </Stack>
        </Paper>
      ) : detailQuery.isError || !checklist ? (
        <QueryErrorState
          message="Couldn't load the checklist's steps."
          onRetry={() => detailQuery.refetch()}
          isRetrying={detailQuery.isRefetching}
        />
      ) : (
        <>
          <WorklistProgressCard
            progress={checklist.progress}
            title="Progress"
          />
          <ChecklistItemsList checklist={checklist} />
        </>
      )}

      {checklist ? (
        <AddChecklistItemModal
          checklistId={checklist.id}
          opened={addOpen}
          onClose={() => setAddOpen(false)}
        />
      ) : null}
    </Stack>
  );
}
