"use client";

import { useCallback, useRef } from "react";
import { Drawer, Stack, Text } from "@peppermint/ui";
import { confirmDiscardChanges } from "@/modules/admin/uploaded-files/_shared/confirmDiscardChanges";
import { OfferCreateForm } from "../../form/OfferCreateForm";
import type { OfferCreateValues } from "../../form/OfferCreateForm.types";
import { useCreateOffer } from "../../offers.hooks";
import type { RecordOfferDrawerProps } from "./RecordOfferDrawer.types";

/**
 * Records an offer against a journey that is already known, from a side panel
 * so the journey stays in view behind it. The journey is locked into the form
 * (no picker). Closing with typed values asks before discarding; a successful
 * create hands the new draft to the host, which opens it, then closes.
 */
export function RecordOfferDrawer({
  journey,
  opened,
  onClose,
  onCreated,
}: RecordOfferDrawerProps) {
  const mutation = useCreateOffer();
  // A ref, not state: the form reports every flip and nothing here renders
  // from it — only the close handler reads it.
  const dirtyRef = useRef(false);

  const handleDirtyChange = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty;
  }, []);

  const closeAndReset = () => {
    dirtyRef.current = false;
    onClose();
  };

  const handleClose = () => {
    if (mutation.isPending) return;
    if (dirtyRef.current) confirmDiscardChanges(closeAndReset);
    else closeAndReset();
  };

  const handleSubmit = (values: OfferCreateValues) => {
    mutation.mutate(values, {
      onSuccess: (created) => {
        onCreated(created);
        closeAndReset();
      },
    });
  };

  const applicantName = journey.applicant.full_name || "this applicant";
  const destination = journey.target_country
    ? `journey to ${journey.target_country}`
    : "journey with no destination yet";

  return (
    <Drawer
      opened={opened}
      onClose={handleClose}
      position="right"
      size="xl"
      title="Record offer"
      // The form pads itself; the drawer body's own padding would double it.
      styles={{ body: { padding: 0 } }}
    >
      <Stack gap={0}>
        <Text size="xs" c="dimmed" px="md" pt="xs">
          For {applicantName} · {destination}
        </Text>
        <OfferCreateForm
          lockedJourneyId={journey.id}
          onSubmit={handleSubmit}
          isLoading={mutation.isPending}
          onDirtyChange={handleDirtyChange}
        />
      </Stack>
    </Drawer>
  );
}
