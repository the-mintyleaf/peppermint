"use client";

import { Center, Loader, Modal, Stack } from "@peppermint/ui";

import { QueryErrorState } from "@/components/QueryErrorState";
// Concrete-file imports, never the applicant-journeys barrel: its form barrel
// imports the applicants barrel for picker hooks, which would close a cycle.
import {
  useJourneyDetail,
  useUpdateJourney,
} from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import { AddJourneyForm } from "@/modules/admin/applicant-journeys/form/AddJourneyForm";
import {
  JourneyForm,
  toJourneyUpdatePayload,
} from "@/modules/admin/applicant-journeys/form/JourneyForm";

import type {
  EditJourneyModalProps,
  NewJourneyModalProps,
} from "./JourneyModals.types";

/**
 * The guided add-journey (destination → checklist → optional details), the
 * same form the applicant journey drawer shows; the new journey is then
 * selected, landing on its checklist.
 */
export function NewJourneyModal({
  applicantId,
  opened,
  onClose,
  onCreated,
}: NewJourneyModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="Add journey" size="lg">
      <AddJourneyForm
        applicantId={applicantId}
        padded
        onCancel={onClose}
        onAdded={({ journey }) => {
          onClose();
          onCreated?.(journey);
        }}
      />
    </Modal>
  );
}

/**
 * Edit always works from the **detail** fetch, never a list row: the list
 * shape omits `notes`, and `PATCH` replaces what it is sent, so a list-row
 * prefill would blank the notes on save.
 */
export function EditJourneyModal({
  journeyId,
  onClose,
}: EditJourneyModalProps) {
  const { data, isLoading, isError, isRefetching, refetch } =
    useJourneyDetail(journeyId);
  const updateMutation = useUpdateJourney(journeyId ?? "");

  return (
    <Modal opened={journeyId !== null} onClose={onClose} title="Edit journey">
      {isLoading ? (
        <Center py="xl">
          <Loader size="sm" aria-label="Loading the journey" />
        </Center>
      ) : isError || !data ? (
        <Stack p="md">
          <QueryErrorState
            message="Couldn't load this journey."
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        </Stack>
      ) : (
        <JourneyForm
          initialValues={data}
          isLoading={updateMutation.isPending}
          onSubmit={(values) => {
            updateMutation.mutate(toJourneyUpdatePayload(values), {
              onSuccess: onClose,
            });
          }}
        />
      )}
    </Modal>
  );
}
