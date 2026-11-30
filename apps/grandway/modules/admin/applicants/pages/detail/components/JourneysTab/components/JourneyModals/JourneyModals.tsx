"use client";

import { Center, Loader, Modal, Stack } from "@peppermint/ui";

import { QueryErrorState } from "@/components/QueryErrorState";
// Concrete-file imports, never the applicant-journeys barrel: its form barrel
// imports the applicants barrel for picker hooks, which would close a cycle.
import {
  useCreateJourney,
  useJourneyDetail,
  useUpdateJourney,
} from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import {
  JourneyForm,
  toJourneyPayload,
  toJourneyUpdatePayload,
} from "@/modules/admin/applicant-journeys/form/JourneyForm";

import type {
  EditJourneyModalProps,
  NewJourneyModalProps,
} from "./JourneyModals.types";

/** A new study objective for this applicant; the new journey is then selected. */
export function NewJourneyModal({
  applicantId,
  opened,
  onClose,
  onCreated,
}: NewJourneyModalProps) {
  const createMutation = useCreateJourney();
  return (
    <Modal opened={opened} onClose={onClose} title="New journey">
      <JourneyForm
        applicantId={applicantId}
        isLoading={createMutation.isPending}
        onSubmit={(values) => {
          createMutation.mutate(toJourneyPayload(values), {
            onSuccess: (journey) => {
              onClose();
              onCreated?.(journey);
            },
          });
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
