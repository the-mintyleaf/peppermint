"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Group,
  NumberInput,
  Slider,
  Stack,
  Switch,
  Text,
} from "@peppermint/ui";
import { usePanelContentPersist } from "../../hooks/usePanelContentPersist";
import {
  PAGE_GAP_ACTIVE_ATTR,
  PAGE_GAP_MAX_INCHES,
  PAGE_GAP_STEP_INCHES,
  isHeaderLineShown,
  isHeaderRowShown,
  readContentPageLayout,
  restorePageLayout,
  withPageLayoutChange,
  type PageLayoutChange,
  type StoredHeaderProps,
} from "../../utils/pageLayout";
import type {
  PageGapInputProps,
  PageLayoutControlsProps,
} from "./PageLayoutControls.types";

const inputStyles = {
  input: {
    fontSize: "var(--mantine-font-size-xs)",
    minHeight: 24,
    height: 24,
    padding: "0 6px",
  },
};

const showGapGuides = () =>
  globalThis.document?.body.setAttribute(PAGE_GAP_ACTIVE_ATTR, "");
const hideGapGuides = () =>
  globalThis.document?.body.removeAttribute(PAGE_GAP_ACTIVE_ATTR);
/** Slider released: keep the guides while a gap number box still has focus. */
const hideGapGuidesUnlessTyping = () => {
  if (globalThis.document?.activeElement?.closest("[data-page-gap-input]"))
    return;
  hideGapGuides();
};

/**
 * The page-layout part of a document's Customizations panel: the header and
 * footer gaps, and on LOR/MOI letters whether the header line and the
 * letter-no./date row print. Saved with the document (`usePanelContentPersist`),
 * writing only `content.headerProps`' layout keys.
 */
export function PageLayoutControls({
  document: doc,
  onUpdate,
  onPersist,
  disabled,
  defaults,
  headerSwitches = false,
}: PageLayoutControlsProps) {
  const { change, refusal, locked } = usePanelContentPersist<PageLayoutChange>({
    document: doc,
    onUpdate,
    onPersist,
    disabled,
    apply: withPageLayoutChange,
    restore: restorePageLayout,
  });

  useEffect(() => hideGapGuides, []);

  const gaps = readContentPageLayout(doc.content, defaults);
  const headerProps = (doc.content as { headerProps?: StoredHeaderProps })
    .headerProps;

  return (
    <Stack gap="md">
      {refusal ? (
        <Alert color="red" variant="light" p="xs">
          <Stack gap={4}>
            <Text size="xs">Not saved: {refusal}</Text>
            <Text size="xs">
              The page still prints as it did before. Make the change again to
              retry.
            </Text>
          </Stack>
        </Alert>
      ) : null}
      {/* Keyed by document so the number boxes start from this document's gaps. */}
      <PageGapInput
        key={`${doc.id}-top`}
        label="Header gap"
        value={gaps.top}
        disabled={locked}
        onChange={(inches) => change({ height: inches })}
      />
      <PageGapInput
        key={`${doc.id}-bottom`}
        label="Footer gap"
        value={gaps.bottom}
        disabled={locked}
        onChange={(inches) => change({ paddingBottom: inches })}
      />
      {headerSwitches ? (
        <Stack gap="xs">
          <Switch
            size="xs"
            label="Print header line"
            checked={isHeaderLineShown(headerProps)}
            disabled={locked}
            onChange={(event) =>
              change({ showHeaderLine: event.currentTarget.checked })
            }
          />
          <Switch
            size="xs"
            label="Print letter no. and date"
            checked={isHeaderRowShown(headerProps)}
            disabled={locked}
            onChange={(event) =>
              change({ showHeaderRow: event.currentTarget.checked })
            }
          />
        </Stack>
      ) : null}
    </Stack>
  );
}

/** One gap: a slider and a number box, in inches. */
function PageGapInput({ label, value, disabled, onChange }: PageGapInputProps) {
  // The number box keeps what is typed ("1.") until it reads as a number.
  const [draft, setDraft] = useState<number | string>(value);
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(value);
  }

  const commit = (inches: number) => {
    if (inches < 0 || inches > PAGE_GAP_MAX_INCHES) return;
    onChange(inches);
  };

  return (
    <Stack gap={4}>
      <Text fz="xs" fw={500} c="dimmed">
        {label}
      </Text>
      <Group gap="xs" align="center">
        <Slider
          value={value}
          onChange={(inches) => {
            showGapGuides();
            commit(inches);
          }}
          onChangeEnd={hideGapGuidesUnlessTyping}
          min={0}
          max={PAGE_GAP_MAX_INCHES}
          step={PAGE_GAP_STEP_INCHES}
          label={(v) => `${v.toFixed(2)}in`}
          thumbLabel={label}
          disabled={disabled}
          style={{ flex: 1 }}
        />
        <NumberInput
          aria-label={`${label} in inches`}
          value={draft}
          onChange={(next) => {
            setDraft(next);
            if (typeof next === "number") commit(next);
          }}
          onFocus={showGapGuides}
          onBlur={() => {
            hideGapGuides();
            // A cleared or half-typed box shows the gap that prints again.
            setDraft(value);
          }}
          data-page-gap-input=""
          min={0}
          max={PAGE_GAP_MAX_INCHES}
          step={PAGE_GAP_STEP_INCHES}
          decimalScale={2}
          suffix="in"
          size="xs"
          disabled={disabled}
          styles={inputStyles}
          style={{ width: 64 }}
          hideControls
        />
      </Group>
    </Stack>
  );
}
