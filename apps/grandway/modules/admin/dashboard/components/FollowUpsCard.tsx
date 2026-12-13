"use client";

import { useState } from "react";
import { Divider, SegmentedControl, Stack, Text } from "@peppermint/ui";
import { REMINDER_PREVIEW_ROWS, useDueReminders } from "../dashboard.hooks";
import { TONE_COLOR, toneForAlert, type AlertBand } from "../dashboard.tone";
import { DashboardCard } from "./DashboardCard";
import { ReminderRowView } from "./ReminderRowView";
import { SectionState } from "./SectionState";

const VIEWS = [
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
] as const;

type ViewKey = (typeof VIEWS)[number]["value"];

const EMPTY_MESSAGE: Record<ViewKey, string> = {
  overdue: "Nothing overdue. Every follow-up is on time.",
  today: "Nothing due today.",
  upcoming: "No follow-ups scheduled ahead.",
};

/** How serious a window is when it holds anything. */
const BAND: Record<ViewKey, AlertBand> = {
  overdue: "critical",
  today: "warning",
  upcoming: "info",
};

/**
 * Staff-set follow-ups that are due. Not part of the dashboard API — it reads
 * `/api/v1/reminders/` directly — and it is the only place a Lead Manager sees
 * their due follow-ups without opening each record (reminder alerts are routed
 * to Admins only), so it must stay visible to both staff tiers.
 *
 * Every count is the server's total for that window (`meta.count`), never the
 * length of the rows on screen.
 */
export function FollowUpsCard() {
  // `null` until the reader picks a window; until then the card opens on the
  // most urgent window that has anything in it. A reminder cannot be created in
  // the past, so "Overdue" is usually empty and a fixed default would greet most
  // offices with an empty card.
  const [chosenView, setChosenView] = useState<ViewKey | null>(null);
  const { buckets, isPending, isError, refetch, isRefetching } =
    useDueReminders();

  const firstPopulated =
    VIEWS.find((entry) => buckets[entry.value].total > 0)?.value ?? "overdue";
  const view = chosenView ?? firstPopulated;
  const current = buckets[view];
  const tone = TONE_COLOR[toneForAlert(current.total, BAND[view])];
  const hiddenCount = current.total - current.rows.length;

  return (
    <DashboardCard
      title="Follow-ups"
      subtitle="Reminders staff have set on applicants and clients"
      controls={
        <SegmentedControl
          size="xs"
          radius="md"
          aria-label="Follow-ups to show"
          value={view}
          onChange={(value) => setChosenView(value as ViewKey)}
          data={VIEWS.map((entry) => ({
            value: entry.value,
            label: isPending
              ? entry.label
              : `${entry.label} · ${buckets[entry.value].total.toLocaleString()}`,
          }))}
        />
      }
    >
      <SectionState
        isPending={isPending}
        isError={isError}
        errorMessage="Couldn't load follow-ups."
        onRetry={() => refetch()}
        isRetrying={isRefetching}
        isEmpty={current.rows.length === 0}
        emptyMessage={EMPTY_MESSAGE[view]}
        skeletonHeight={280}
      >
        <Stack gap={0}>
          {current.rows
            .slice(0, REMINDER_PREVIEW_ROWS)
            .map((reminder, index) => (
              <Stack key={reminder.id} gap={0}>
                {index > 0 ? <Divider /> : null}
                <ReminderRowView
                  reminder={reminder}
                  today={buckets.todayDate}
                  tone={tone}
                />
              </Stack>
            ))}

          {hiddenCount > 0 ? (
            <Text size="xs" c="dimmed" pt="sm">
              {hiddenCount.toLocaleString()} more not shown. Each follow-up
              lives on its applicant or client.
            </Text>
          ) : null}
        </Stack>
      </SectionState>
    </DashboardCard>
  );
}
