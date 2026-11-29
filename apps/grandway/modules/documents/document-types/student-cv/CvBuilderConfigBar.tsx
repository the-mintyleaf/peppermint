"use client";

import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Badge,
  Checkbox,
  ColorSwatch,
  Divider,
  Group,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
  VisuallyHidden,
} from "@peppermint/ui";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { FilePlusIcon } from "@phosphor-icons/react/dist/csr/FilePlus";

import { PageLayoutControls } from "../../components/PageLayoutControls";
import { usePanelContentPersist } from "../../hooks/usePanelContentPersist";
import type {
  DocumentConfigBarProps,
  DocumentContent,
} from "../../documents.types";
import { FULL_PAGE_GAPS } from "../../utils/pageLayout";
import {
  CV_ACCENTS,
  CV_SECTION_LABELS,
  isSectionEmpty,
  normalizeCvBuilderContent,
  type CvBuilderContent,
  type CvSectionKey,
  type CvSectionSetting,
} from "./cvBuilderContent";
import { useCvOverflow } from "./cvOverflow";
import type {
  CvAccentPickerProps,
  CvPanelChange,
  CvSectionListProps,
} from "./CvBuilderConfigBar.types";

const PANEL_KEYS = ["layout", "accent", "font_family", "sections"] as const;

/** The panel's change written onto a complete v2 body (an unbuilt CV gets the defaults). */
function applyPanelChange(
  content: DocumentContent,
  change: CvPanelChange,
): DocumentContent {
  return {
    ...normalizeCvBuilderContent(content),
    ...change,
  } as DocumentContent;
}

/** `current` with only the panel's keys put back as they were in `saved`. */
function restorePanelKeys(
  current: DocumentContent,
  saved: DocumentContent,
): DocumentContent {
  const next: Record<string, unknown> = { ...current };
  const from = saved as Record<string, unknown>;
  for (const key of PANEL_KEYS) {
    if (key in from) next[key] = from[key];
    else delete next[key];
  }
  return next as DocumentContent;
}

/**
 * The CV's Customizations panel: how it prints. Layout, accent, font, which
 * sections show and in what order, where a new page starts, then the page gaps.
 * Everything previews at once and saves after a pause (`usePanelContentPersist`).
 */
export function CvBuilderConfigBar(props: DocumentConfigBarProps) {
  const { document: doc } = props;
  const content = normalizeCvBuilderContent(doc.content);
  const { change, refusal, locked } = usePanelContentPersist<CvPanelChange>({
    document: doc,
    onUpdate: props.onUpdate,
    onPersist: props.onPersist,
    disabled: props.disabled,
    apply: applyPanelChange,
    restore: restorePanelKeys,
  });
  const overflows = useCvOverflow(doc.id);

  return (
    <Stack gap="md" p="xs">
      {refusal ? (
        <Alert color="red" variant="light" p="xs">
          <Text size="xs">Not saved: {refusal}</Text>
        </Alert>
      ) : null}
      <Stack gap={6}>
        <Text fz="xs" fw={500} c="dimmed">
          Layout
        </Text>
        <SegmentedControl
          size="xs"
          fullWidth
          value={content.layout}
          disabled={locked}
          onChange={(layout) =>
            change({ layout: layout as CvBuilderContent["layout"] })
          }
          data={[
            { label: "Classic", value: "classic" },
            { label: "Modern", value: "modern" },
          ]}
        />
      </Stack>
      <AccentPicker
        value={content.accent}
        disabled={locked}
        onChange={(accent) => change({ accent })}
      />
      <Stack gap={6}>
        <Text fz="xs" fw={500} c="dimmed">
          Font
        </Text>
        <SegmentedControl
          size="xs"
          fullWidth
          value={content.font_family}
          disabled={locked}
          onChange={(font) =>
            change({ font_family: font as CvBuilderContent["font_family"] })
          }
          data={[
            { label: "Sans", value: "sans" },
            { label: "Serif", value: "serif" },
          ]}
        />
      </Stack>
      <Divider />
      {overflows.length > 0 ? (
        <Alert color="red" variant="light" p="xs">
          <Text size="xs">
            {overflows[0].sidebar
              ? "The sidebar is too full. Shorten Skills or switch to Classic."
              : `Page ${overflows[0].page} overflows. Turn on “Start on a new page” for a later section, or hide one.`}
          </Text>
        </Alert>
      ) : null}
      <SectionList
        content={content}
        disabled={locked}
        overflowSection={overflows[0]?.section ?? null}
        onChange={(sections) => change({ sections })}
      />
      <Divider />
      <PageLayoutControls {...props} defaults={FULL_PAGE_GAPS} />
    </Stack>
  );
}

function AccentPicker({ value, disabled, onChange }: CvAccentPickerProps) {
  return (
    <Stack gap={6}>
      <Text fz="xs" fw={500} c="dimmed">
        Accent colour
      </Text>
      <Group gap="xs">
        {CV_ACCENTS.map((swatch) => {
          const selected = swatch.value === value;
          return (
            <ColorSwatch
              key={swatch.value}
              component="button"
              type="button"
              color={swatch.value}
              onClick={() => !disabled && onChange(swatch.value)}
              aria-label={swatch.label}
              aria-pressed={selected}
              title={swatch.label}
              style={{
                cursor: disabled ? "not-allowed" : "pointer",
                color: "white",
                outline: selected
                  ? "2px solid var(--mantine-color-brand-6)"
                  : "none",
                outlineOffset: 2,
              }}
            >
              {selected && <CheckIcon size={14} aria-hidden />}
            </ColorSwatch>
          );
        })}
      </Group>
    </Stack>
  );
}

/**
 * Which sections print, in what order, and where a new sheet starts. Personal
 * is always first and isn't listed. Up/down buttons rather than dragging, so
 * the keyboard can do everything; the move is announced.
 */
function SectionList({
  content,
  disabled,
  overflowSection,
  onChange,
}: CvSectionListProps) {
  const [announcement, setAnnouncement] = useState("");
  const sections = content.sections;
  // Modern prints Skills and Languages in page 1's sidebar, so no page break applies.
  const inSidebar = (key: CvSectionKey) =>
    content.layout === "modern" && (key === "skills" || key === "languages");
  const update = (index: number, patch: Partial<CvSectionSetting>) =>
    onChange(sections.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const move = (from: number, to: number) => {
    const next = [...sections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
    setAnnouncement(
      `${CV_SECTION_LABELS[moved.key]} moved to position ${to + 1} of ${next.length}`,
    );
  };

  return (
    <Stack gap={6}>
      <Text fz="xs" fw={500} c="dimmed">
        Sections
      </Text>
      {sections.map((section, index) => {
        const label = CV_SECTION_LABELS[section.key];
        return (
          <Group
            key={section.key}
            gap={4}
            wrap="nowrap"
            justify="space-between"
          >
            <Group gap={6} wrap="nowrap" style={{ minWidth: 0 }}>
              <Checkbox
                size="xs"
                label={label}
                checked={section.visible}
                disabled={disabled}
                onChange={(event) =>
                  update(index, { visible: event.currentTarget.checked })
                }
              />
              {isSectionEmpty(content, section.key) ? (
                <Badge size="xs" variant="light" color="gray">
                  Empty
                </Badge>
              ) : null}
              {overflowSection === section.key ? (
                <Badge size="xs" variant="light" color="red">
                  Overflows
                </Badge>
              ) : null}
            </Group>
            <Group gap={0} wrap="nowrap">
              <Tooltip
                label={
                  inSidebar(section.key)
                    ? "In the Modern layout this section sits in the sidebar of page 1"
                    : "Start on a new page"
                }
                withinPortal
              >
                <ActionIcon
                  size="sm"
                  variant={section.page_break_before ? "light" : "subtle"}
                  aria-label={`Start ${label} on a new page`}
                  aria-pressed={section.page_break_before}
                  disabled={disabled || inSidebar(section.key)}
                  onClick={() =>
                    update(index, {
                      page_break_before: !section.page_break_before,
                    })
                  }
                >
                  <FilePlusIcon size={14} aria-hidden />
                </ActionIcon>
              </Tooltip>
              <ActionIcon
                size="sm"
                variant="subtle"
                aria-label={`Move ${label} up`}
                disabled={disabled || index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUpIcon size={14} aria-hidden />
              </ActionIcon>
              <ActionIcon
                size="sm"
                variant="subtle"
                aria-label={`Move ${label} down`}
                disabled={disabled || index === sections.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDownIcon size={14} aria-hidden />
              </ActionIcon>
            </Group>
          </Group>
        );
      })}
      <VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>
    </Stack>
  );
}
