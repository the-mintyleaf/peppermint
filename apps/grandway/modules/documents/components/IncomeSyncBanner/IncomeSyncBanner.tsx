"use client";

import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Switch,
  Text,
  dayjs,
  modals,
} from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/csr/LinkSimple";
import { LinkSimpleBreakIcon } from "@phosphor-icons/react/dist/csr/LinkSimpleBreak";

import type { Document } from "../../documents.types";
import {
  fieldsDifferingFromIncomeMaster,
  incomeMasters,
  incomeSyncState,
  sharedFieldsSummary,
} from "../../utils/wodaIncomeSync";
import type {
  IncomeMasterNoteProps,
  IncomeSyncBannerProps,
} from "./IncomeSyncBanner.types";

const masterOption = (doc: Document) => ({
  value: doc.id,
  label: `${doc.label} · updated ${dayjs(doc.updatedAt).format("D MMM YYYY")}`,
});

/**
 * The top of a Tax clearance / Occupation / English income / Agriculture income
 * form: whether its shared fields come from the Annual income letter, the
 * switch that links or unlinks it, and a way to go and edit them there. Linking
 * and unlinking change the form's values only; they take effect on Save.
 */
export function IncomeSyncBanner({
  documentType,
  values,
  documents,
  fieldLabels,
  disabled,
  onLink,
  onUnlink,
  onEditMaster,
}: IncomeSyncBannerProps) {
  const state = incomeSyncState(documents, values);
  const masters = incomeMasters(documents);
  const summary = sharedFieldsSummary(documentType);

  // Linking replaces this letter's shared values: say which ones first.
  const link = (master: Document) => {
    const differing = fieldsDifferingFromIncomeMaster(
      documentType,
      values,
      master.content,
    );
    if (differing.length === 0) {
      onLink(master);
      return;
    }
    const names = differing.map((name) => fieldLabels[name] ?? name);
    modals.openConfirmModal({
      title: <Text size="sm">Replace this letter&apos;s values?</Text>,
      withCloseButton: false,
      zIndex: 400,
      children: (
        <Text size="sm">
          {names.length}{" "}
          {names.length === 1 ? "field differs" : "fields differ"} from Annual
          income and will be replaced: {names.join(", ")}. Fields only this
          letter has are kept.
        </Text>
      ),
      confirmProps: { size: "xs" },
      cancelProps: { size: "xs" },
      labels: { confirm: "Replace and sync", cancel: "Cancel" },
      onConfirm: () => onLink(master),
      styles: { body: { padding: "var(--mantine-spacing-md)" } },
    });
  };

  if (state.kind === "unlinked" && !state.master) {
    return (
      <Alert color="gray" variant="light" title="No Annual income letter yet">
        <Text size="sm">
          Add one to type these details once for every ward letter. Until then,
          fill them in here.
        </Text>
      </Alert>
    );
  }

  const followsPicker =
    masters.length > 1 ? (
      <Select
        size="xs"
        label="Follows"
        data={masters.map(masterOption)}
        value={state.kind === "linked" ? state.master.id : null}
        placeholder="Pick an Annual income letter"
        allowDeselect={false}
        disabled={disabled}
        comboboxProps={{ zIndex: 400 }}
        onChange={(id) => {
          const master = masters.find((doc) => doc.id === id);
          if (master) link(master);
        }}
      />
    ) : null;

  const syncSwitch = (
    <Switch
      size="sm"
      label="Sync with Annual income"
      checked={state.kind === "linked"}
      disabled={disabled}
      onChange={(event) => {
        if (!event.currentTarget.checked) {
          onUnlink();
          return;
        }
        const master = state.master ?? masters[0];
        if (master) link(master);
      }}
    />
  );

  if (state.kind === "linked") {
    return (
      <Alert
        color="blue"
        variant="light"
        icon={<LinkSimpleIcon size={18} aria-hidden />}
        title="Synced from Annual income"
      >
        <Stack gap="xs">
          <Text size="sm">
            {summary} are typed once in the Annual income letter. Change them
            there.
          </Text>
          <Group justify="space-between" align="flex-end" gap="sm">
            {syncSwitch}
            <Button
              size="xs"
              variant="light"
              rightSection={<ArrowSquareOutIcon size={14} aria-hidden />}
              disabled={disabled}
              onClick={() => onEditMaster(state.master)}
            >
              Edit in Annual income
            </Button>
          </Group>
          {followsPicker}
        </Stack>
      </Alert>
    );
  }

  return (
    <Alert
      color="yellow"
      variant="light"
      icon={<LinkSimpleBreakIcon size={18} aria-hidden />}
      title={
        state.kind === "master-removed"
          ? "The Annual income letter was removed"
          : "Not synced with Annual income"
      }
    >
      <Stack gap="xs">
        <Text size="sm">
          {state.kind === "master-removed"
            ? "This letter keeps its current values and can be edited here. Restore that letter or add a new one, then turn sync back on."
            : "This letter keeps its own values. Changes to Annual income will not reach it."}
        </Text>
        {state.master ? syncSwitch : null}
        {followsPicker}
      </Stack>
    </Alert>
  );
}

/** Under the top of the Annual income form: which letters its fields also fill. */
export function IncomeMasterNote({ followers }: IncomeMasterNoteProps) {
  if (followers.length === 0) return null;
  const labels = followers.map((doc) => doc.label);
  const list =
    labels.length === 1
      ? labels[0]
      : `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
  return (
    <Group gap={6} wrap="nowrap" align="flex-start">
      <LinkSimpleIcon size={16} aria-hidden style={{ marginTop: 2 }} />
      <Text size="xs" c="dimmed">
        Applicant, parents, fiscal years, income sources and spokesperson also
        fill {list}.
      </Text>
    </Group>
  );
}
