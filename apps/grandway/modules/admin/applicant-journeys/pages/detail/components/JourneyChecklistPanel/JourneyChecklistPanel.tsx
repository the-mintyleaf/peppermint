"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Button,
  Center,
  Group,
  Loader,
  Paper,
  Progress,
  Stack,
  Text,
} from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ProfileSection } from "@/components/profile";
import { QueryErrorState } from "@/components/QueryErrorState";
// Concrete-file / deep imports of the `checklists` module, never its barrel —
// the checklist and its tickable items already live there, so the journey
// surfaces them rather than rebuilding.
import {
  useChecklistDetail,
  useChecklistsList,
} from "@/modules/admin/checklists/checklists.hooks";
import { AddChecklistItemModal } from "@/modules/admin/checklists/pages/detail/components/AddChecklistItemModal";
import { ChecklistItemsList } from "@/modules/admin/checklists/pages/detail/components/ChecklistItemsList";
import { journeyChecklistListParams } from "../../../../applicantJourneys.checklist";
import { SetUpChecklistForm } from "../../../../form/SetUpChecklistForm";
import type {
  JourneyChecklistPanelProps,
  ProgressLineProps,
} from "./JourneyChecklistPanel.types";

/**
 * Where the checklist stands, said once: its name, one bar, and the two counts
 * that matter (done overall, required done) — plus blocked, the one count that
 * is a warning rather than a figure.
 */
function ProgressLine({ title, progress }: ProgressLineProps) {
  const { total, resolved, required_total, required_resolved, blocked } =
    progress;
  const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const done = total > 0 && resolved === total;

  return (
    <Stack gap={6}>
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Text size="sm" fw={600} truncate>
          {title}
        </Text>
        <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
          {total === 0 ? "No items yet" : `${resolved} of ${total} done`}
        </Text>
      </Group>
      <Progress
        value={pct}
        size="sm"
        color={done ? "green" : undefined}
        aria-label={`Checklist ${pct}% done`}
      />
      <Text size="xs" c="dimmed">
        Required: {required_resolved} of {required_total} done
        {blocked > 0 ? (
          <Text span size="xs" c="red">
            {" "}
            · {blocked} blocked
          </Text>
        ) : null}
      </Text>
    </Stack>
  );
}

/**
 * The journey's checklist as one titled section — the same in the applicant
 * journey drawer and on the applicant's Journeys tab. Heading line carries
 * Full page and Add item; below it the progress line, then the items (the
 * `checklists` module's own `ChecklistItemsList`, so ticking here and on the
 * full page is one flow). With no checklist, the chooser renders inline.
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
    <ProfileSection
      title="Checklist"
      action={
        checklist ? (
          <>
            <Button
              size="compact-xs"
              variant="subtle"
              component={Link}
              href={`/admin/checklists/${checklist.id}`}
              rightSection={<ArrowSquareOutIcon size={12} aria-hidden />}
            >
              Full page
            </Button>
            <Button
              size="compact-xs"
              variant="light"
              leftSection={<PlusIcon size={12} aria-hidden />}
              onClick={() => setAddOpen(true)}
            >
              Add item
            </Button>
          </>
        ) : undefined
      }
    >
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
          message="Couldn't load the checklist's items."
          onRetry={() => detailQuery.refetch()}
          isRetrying={detailQuery.isRefetching}
        />
      ) : (
        <Stack gap="lg">
          <ProgressLine title={checklist.title} progress={checklist.progress} />
          <ChecklistItemsList checklist={checklist} />
        </Stack>
      )}

      {checklist ? (
        <AddChecklistItemModal
          checklistId={checklist.id}
          opened={addOpen}
          onClose={() => setAddOpen(false)}
        />
      ) : null}
    </ProfileSection>
  );
}
