"use client";

import { Button, Group, Stack, Text, modals } from "@peppermint/ui";

interface ConfirmOpenMasterOptions {
  /** This letter's label, e.g. "Tax clearance". */
  letterLabel: string;
  /** Save this letter, then open Annual income. */
  onSave: () => void;
  /** Drop this letter's edits and open Annual income. */
  onDiscard: () => void;
}

/**
 * Asked before "Edit in Annual income" leaves a form with unsaved edits, so
 * nothing typed is lost on the way. Three ways out, the safe one first.
 */
export function confirmOpenMaster({
  letterLabel,
  onSave,
  onDiscard,
}: ConfirmOpenMasterOptions) {
  const id = modals.open({
    title: <Text size="sm">Save changes to {letterLabel} first?</Text>,
    withCloseButton: false,
    zIndex: 400,
    children: (
      <Stack gap="md" p="md">
        <Text size="sm">You have unsaved changes in this letter.</Text>
        <Group justify="flex-end" gap="xs">
          <Button size="xs" variant="default" onClick={() => modals.close(id)}>
            Keep editing
          </Button>
          <Button
            size="xs"
            variant="light"
            color="red"
            onClick={() => {
              modals.close(id);
              onDiscard();
            }}
          >
            Discard changes
          </Button>
          <Button
            size="xs"
            onClick={() => {
              modals.close(id);
              onSave();
            }}
          >
            Save and continue
          </Button>
        </Group>
      </Stack>
    ),
  });
}
