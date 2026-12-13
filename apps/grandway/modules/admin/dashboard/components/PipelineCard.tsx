"use client";

import { useState } from "react";
import { Box, Group, SegmentedControl, Stack, Text } from "@peppermint/ui";
import {
  STAGE_COLORS as JOURNEY_STAGE_COLORS,
  STAGE_LABELS as JOURNEY_STAGE_LABELS,
} from "@/modules/admin/applicant-journeys/applicantJourneys.labels";
import {
  STAGE_COLORS as LEAD_STAGE_COLORS,
  STAGE_LABELS as LEAD_STAGE_LABELS,
} from "@/modules/admin/lead-management/leadCategory.utils";
import {
  OFFER_STATUS_COLORS,
  OFFER_STATUS_LABELS,
} from "@/modules/admin/offers/offers.labels";
import { useDashboardPipeline } from "../dashboard.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import { DISPLAY_TRACKING, TYPE_FIGURE_LG } from "../dashboard.typeScale";
import type { DashboardPipeline } from "../dashboard.types";
import { DashboardCard } from "./DashboardCard";
import { DotMatrix } from "./DotMatrix";
import { SectionState } from "./SectionState";
import type { DashboardSectionProps } from "./DashboardSection.types";

const CHART_ROWS = 12;
/** Dots across the whole chart, whatever the number of columns. */
const CHART_DOTS_ACROSS = 60;

interface PipelineView {
  value: string;
  label: string;
  href: string;
  linkLabel: string;
  counts: (pipeline: DashboardPipeline) => Record<string, number>;
  labels: Record<string, string>;
  colors: Record<string, string>;
  /** The chart's columns, in lifecycle order. */
  columns: string[];
  /** The stages work is still moving through. Their sum is the headline figure. */
  open: string[];
  /** What the headline figure counts. */
  openLabel: string;
  /** Settled stages reported as words beside the figure instead of as columns. */
  aside: string[];
}

const LIVE_LEAD_STAGES = [
  "new",
  "contact_attempted",
  "contacted",
  "counselling",
  "follow_up",
  "ready_for_conversion",
];

const LIVE_JOURNEY_STAGES = [
  "planning",
  "profile_building",
  "shortlisting",
  "applying",
  "offer_stage",
  "visa_stage",
];

/**
 * Stage labels and colours come from the module that owns the stage, so a
 * column here means the same thing as a badge on that module's list.
 */
const VIEWS: PipelineView[] = [
  {
    value: "leads",
    label: "Leads",
    href: DASHBOARD_LINKS.leads,
    linkLabel: "Open the lead board",
    counts: (pipeline) => pipeline.leads_by_stage,
    labels: LEAD_STAGE_LABELS,
    colors: LEAD_STAGE_COLORS,
    columns: LIVE_LEAD_STAGES,
    open: LIVE_LEAD_STAGES,
    openLabel: "live leads",
    aside: ["converted", "lost"],
  },
  {
    value: "journeys",
    label: "Journeys",
    href: DASHBOARD_LINKS.journeys,
    linkLabel: "Open journeys",
    counts: (pipeline) => pipeline.journeys_by_stage,
    labels: JOURNEY_STAGE_LABELS,
    colors: JOURNEY_STAGE_COLORS,
    columns: LIVE_JOURNEY_STAGES,
    open: LIVE_JOURNEY_STAGES,
    openLabel: "journeys under way",
    aside: ["completed", "closed", "deferred"],
  },
  {
    value: "offers",
    label: "Offers",
    href: DASHBOARD_LINKS.offers,
    linkLabel: "Open offers",
    counts: (pipeline) => pipeline.offers_by_status,
    labels: OFFER_STATUS_LABELS,
    colors: OFFER_STATUS_COLORS,
    // Every status is a column here: with only two open statuses, a chart of
    // the open ones alone would be two blocks.
    columns: [
      "draft",
      "issued",
      "accepted",
      "rejected",
      "withdrawn",
      "deferred",
      "expired",
    ],
    open: ["draft", "issued"],
    openLabel: "offers open",
    aside: [],
  },
];

function PipelineBody({
  view,
  pipeline,
}: {
  view: PipelineView;
  pipeline: DashboardPipeline;
}) {
  const counts = view.counts(pipeline);
  const columns = view.columns.map((key) => ({
    key,
    label: view.labels[key],
    value: counts[key] ?? 0,
    color: view.colors[key],
  }));
  const openTotal = view.open.reduce(
    (total, key) => total + (counts[key] ?? 0),
    0,
  );
  const figures = columns
    .map((column) => `${column.label} ${column.value.toLocaleString()}`)
    .join(", ");

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" gap="md">
        <Group gap="xs" align="baseline" wrap="nowrap">
          <Text {...TYPE_FIGURE_LG} style={DISPLAY_TRACKING}>
            {openTotal.toLocaleString()}
          </Text>
          <Text size="sm" c="dimmed">
            {view.openLabel}
          </Text>
        </Group>

        <Group gap="md">
          {view.aside.map((key) => (
            <Text key={key} size="xs" c="dimmed">
              {view.labels[key]}{" "}
              <Text span fw={600} c="var(--mantine-color-text)">
                {(counts[key] ?? 0).toLocaleString()}
              </Text>
            </Text>
          ))}
        </Group>
      </Group>

      <DotMatrix
        columns={columns}
        rows={CHART_ROWS}
        dotsWide={Math.round(CHART_DOTS_ACROSS / columns.length)}
        showValues
        ariaLabel={`${view.label} by stage: ${figures}`}
      />

      {/* The legend is in column order, so it also labels the columns left to
          right — colour is never the only way to tell two stages apart. */}
      <Group gap="md" style={{ rowGap: 6 }}>
        {columns.map((column) => (
          <Group key={column.key} gap={6} wrap="nowrap">
            <Box
              w={8}
              h={8}
              bg={`${column.color}.6`}
              style={{ borderRadius: "50%" }}
              aria-hidden
            />
            <Text size="xs">{column.label}</Text>
          </Group>
        ))}
      </Group>
    </Stack>
  );
}

/**
 * Where the work sits right now: one `pipeline` request, three ways to read it.
 * Switching the view costs nothing — all three are in the same response — and
 * the arrow follows the view to that module's list.
 */
export function PipelineCard({ filters }: DashboardSectionProps) {
  const [viewValue, setViewValue] = useState(VIEWS[0].value);
  const { data, isPending, isError, refetch, isRefetching } =
    useDashboardPipeline(filters);
  const view = VIEWS.find((entry) => entry.value === viewValue) ?? VIEWS[0];

  return (
    <DashboardCard
      title="Pipeline"
      subtitle="Where the work sits right now, stage by stage"
      href={view.href}
      linkLabel={view.linkLabel}
      controls={
        <SegmentedControl
          size="xs"
          radius="md"
          aria-label="Pipeline to show"
          value={view.value}
          onChange={setViewValue}
          data={VIEWS.map(({ value, label }) => ({ value, label }))}
        />
      }
    >
      <SectionState
        isPending={isPending}
        isError={isError && !data}
        errorMessage="Couldn't load the pipeline."
        onRetry={() => refetch()}
        isRetrying={isRefetching}
        skeletonHeight={280}
      >
        {data ? <PipelineBody view={view} pipeline={data} /> : null}
      </SectionState>
    </DashboardCard>
  );
}
