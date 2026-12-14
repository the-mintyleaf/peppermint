"use client";

import { useState } from "react";
import {
  Anchor,
  Stack,
  Text,
  ThemeIcon,
  Timeline,
  dayjs,
} from "@peppermint/ui";
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react/dist/csr/ClockCounterClockwise";

import { renderValue } from "../HistoryTable/HistoryTable.utils";
import type { HistoryTimelineProps } from "./HistoryTimeline.types";

/**
 * The audit history as a timeline, for a narrow column where `HistoryTable`'s
 * four columns would scroll sideways. Same entries, same icons, same facts:
 * what happened, who did it and when, then the reason and each
 * `field: from → to` change. Read-only by construction, since every entry is
 * server-written.
 *
 * Loading, error and empty states belong to the calling panel; this draws a
 * non-empty list only.
 */
export function HistoryTimeline({
  entries,
  iconFor,
  truncatedNote,
  initialCount,
}: HistoryTimelineProps) {
  const [expanded, setExpanded] = useState(false);
  const collapsible =
    initialCount !== undefined && entries.length > initialCount;
  const shown =
    collapsible && !expanded ? entries.slice(0, initialCount) : entries;

  return (
    <Stack gap="sm">
      <Timeline bulletSize={24} lineWidth={1}>
        {shown.map((entry) => {
          const resolved = iconFor?.(entry.action);
          const timestamp = dayjs(entry.created_at);
          const changes = Object.entries(entry.changes ?? {});
          return (
            <Timeline.Item
              key={entry.id}
              bullet={
                <ThemeIcon
                  variant="light"
                  color={resolved?.color ?? "gray"}
                  size={24}
                  radius="xl"
                >
                  {resolved?.icon ?? (
                    <ClockCounterClockwiseIcon size={14} aria-hidden />
                  )}
                </ThemeIcon>
              }
            >
              <Stack gap={2}>
                <Text size="sm" fw={500}>
                  {entry.summary || entry.action.replace(/_/g, " ")}
                </Text>
                <Text size="xs" c="dimmed">
                  {entry.actor_label || `(${entry.actor_type ?? "system"})`}
                  {" · "}
                  <time dateTime={entry.created_at}>
                    {timestamp.format("MMM D, YYYY h:mm A")}
                  </time>
                </Text>
                {entry.reason ? <Text size="xs">{entry.reason}</Text> : null}
                {changes.map(([field, change]) => (
                  <Text
                    key={field}
                    size="xs"
                    c="dimmed"
                    style={{ overflowWrap: "anywhere" }}
                  >
                    {field}: {renderValue(change.from)} →{" "}
                    {renderValue(change.to)}
                  </Text>
                ))}
              </Stack>
            </Timeline.Item>
          );
        })}
      </Timeline>
      {collapsible ? (
        <Anchor
          component="button"
          type="button"
          size="xs"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          style={{ alignSelf: "flex-start" }}
        >
          {expanded ? "Show fewer" : `Show all ${entries.length} entries`}
        </Anchor>
      ) : null}
      {truncatedNote && (!collapsible || expanded) ? (
        <Text size="xs" c="dimmed">
          {truncatedNote}
        </Text>
      ) : null}
    </Stack>
  );
}
