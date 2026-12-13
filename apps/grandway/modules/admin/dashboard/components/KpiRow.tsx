"use client";

import type { ComponentType } from "react";
import { SimpleGrid, Skeleton, Stack } from "@peppermint/ui";
import { AddressBookIcon } from "@phosphor-icons/react/dist/csr/AddressBook";
import { CompassIcon } from "@phosphor-icons/react/dist/csr/Compass";
import { HandshakeIcon } from "@phosphor-icons/react/dist/csr/Handshake";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { QueryErrorState } from "@/components/QueryErrorState";
import { STAGE_LABELS as JOURNEY_STAGE_LABELS } from "@/modules/admin/applicant-journeys/applicantJourneys.labels";
import { STATUS_LABELS as APPLICANT_STATUS_LABELS } from "@/modules/admin/applicants/applicants.labels";
import { STAGE_LABELS as LEAD_STAGE_LABELS } from "@/modules/admin/lead-management/leadCategory.utils";
import { OFFER_STATUS_LABELS } from "@/modules/admin/offers/offers.labels";
import { useDashboardPipeline, useDashboardSummary } from "../dashboard.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import type { DashboardPipeline, DashboardSummary } from "../dashboard.types";
import { DotMatrix } from "./DotMatrix";
import { KpiCard } from "./KpiCard";
import type { DashboardSectionProps } from "./DashboardSection.types";
import type { KpiCardProps } from "./KpiCard.types";

/** Dots in a mini chart, top to bottom. */
const CHART_ROWS = 6;
/** Fixed, so a dot is the same size on every card whatever its column count. */
const CHART_DOT_SIZE = 11;

interface KpiSpec {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  color: string;
  href: string;
  /** Which request supplies the headline figure — decides its loading/error state. */
  valueFrom: "summary" | "pipeline";
  value: (
    summary: DashboardSummary | undefined,
    pipeline: DashboardPipeline | undefined,
  ) => number | undefined;
  /** The supporting count under the figure. Always from `pipeline`. */
  detail: (pipeline: DashboardPipeline) => KpiCardProps["detail"];
  /** The breakdown the mini chart draws, in lifecycle order. */
  breakdown: (pipeline: DashboardPipeline) => Record<string, number>;
  breakdownLabels: Record<string, string>;
  /** What the breakdown is split by, for the chart's accessible name. */
  breakdownBy: string;
}

function sum(counts: Record<string, number>): number {
  return Object.values(counts).reduce((total, count) => total + count, 0);
}

/**
 * The four headline figures, in the order a person moves through the office:
 * lead → applicant → journey → offer.
 *
 * Each card pairs a total with one supporting count and a dot chart of how that
 * total splits by stage. The first three totals are `summary.volumes`; offers
 * has no volume there, so its total is the sum of `pipeline.offers_by_status`.
 */
const KPIS: KpiSpec[] = [
  {
    id: "leads",
    label: "Leads",
    icon: AddressBookIcon,
    color: "violet",
    href: DASHBOARD_LINKS.leads,
    valueFrom: "summary",
    value: (summary) => summary?.volumes.leads_total,
    detail: (pipeline) => ({
      value: pipeline.leads_by_stage.converted,
      label: "converted",
      color: "teal",
    }),
    breakdown: (pipeline) => pipeline.leads_by_stage,
    breakdownLabels: LEAD_STAGE_LABELS,
    breakdownBy: "stage",
  },
  {
    id: "applicants",
    label: "Active applicants",
    icon: UsersIcon,
    color: "brand",
    href: DASHBOARD_LINKS.applicants,
    valueFrom: "summary",
    value: (summary) => summary?.volumes.applicants_active,
    detail: (pipeline) => ({
      value: pipeline.applicants_by_status.dormant,
      label: "dormant",
    }),
    breakdown: (pipeline) => pipeline.applicants_by_status,
    breakdownLabels: APPLICANT_STATUS_LABELS,
    breakdownBy: "status",
  },
  {
    id: "journeys",
    label: "Journeys",
    icon: CompassIcon,
    color: "blue",
    href: DASHBOARD_LINKS.journeys,
    valueFrom: "summary",
    value: (summary) => summary?.volumes.journeys_total,
    detail: (pipeline) => ({
      value: pipeline.journeys_by_stage.completed,
      label: "completed",
      color: "teal",
    }),
    breakdown: (pipeline) => pipeline.journeys_by_stage,
    breakdownLabels: JOURNEY_STAGE_LABELS,
    breakdownBy: "stage",
  },
  {
    id: "offers",
    label: "Offers",
    icon: HandshakeIcon,
    color: "teal",
    href: DASHBOARD_LINKS.offers,
    valueFrom: "pipeline",
    value: (_summary, pipeline) =>
      pipeline ? sum(pipeline.offers_by_status) : undefined,
    detail: (pipeline) => ({
      value: pipeline.offers_by_status.accepted,
      label: "accepted",
      color: "teal",
    }),
    breakdown: (pipeline) => pipeline.offers_by_status,
    breakdownLabels: OFFER_STATUS_LABELS,
    breakdownBy: "status",
  },
];

/** A three-status breakdown gets wider columns, so every mini chart is about as wide. */
function dotsWideFor(columnCount: number): number {
  return Math.max(1, Math.round(9 / columnCount));
}

function MiniChart({
  spec,
  pipeline,
}: {
  spec: KpiSpec;
  pipeline: DashboardPipeline;
}) {
  const columns = Object.entries(spec.breakdown(pipeline)).map(
    ([key, value]) => ({
      key,
      label: spec.breakdownLabels[key] ?? key,
      value,
      color: spec.color,
    }),
  );
  const figures = columns
    .map((column) => `${column.label} ${column.value.toLocaleString()}`)
    .join(", ");

  return (
    <DotMatrix
      columns={columns}
      rows={CHART_ROWS}
      dotsWide={dotsWideFor(columns.length)}
      dotSize={CHART_DOT_SIZE}
      ariaLabel={`${spec.label} by ${spec.breakdownBy}: ${figures}`}
    />
  );
}

/**
 * The headline row. Two requests feed four cards, and each half of a card
 * waits on its own request — a slow `pipeline` never holds back the totals.
 */
export function KpiRow({ filters }: DashboardSectionProps) {
  const summary = useDashboardSummary(filters);
  const pipeline = useDashboardPipeline(filters);
  const failed = [summary, pipeline].filter((query) => query.isError);

  return (
    <Stack gap="sm">
      <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
        {KPIS.map((spec) => {
          const source = spec.valueFrom === "summary" ? summary : pipeline;
          return (
            <KpiCard
              key={spec.id}
              label={spec.label}
              icon={spec.icon}
              color={spec.color}
              href={spec.href}
              value={spec.value(summary.data, pipeline.data)}
              isPending={source.isPending}
              isError={source.isError}
              detail={pipeline.data ? spec.detail(pipeline.data) : undefined}
              chart={
                pipeline.data ? (
                  <MiniChart spec={spec} pipeline={pipeline.data} />
                ) : pipeline.isPending ? (
                  <Skeleton
                    height={CHART_ROWS * CHART_DOT_SIZE}
                    width={96}
                    radius="sm"
                  />
                ) : null
              }
            />
          );
        })}
      </SimpleGrid>

      {failed.length > 0 ? (
        <QueryErrorState
          message="Couldn't load some of the headline figures."
          onRetry={() => failed.forEach((query) => void query.refetch())}
          isRetrying={failed.some((query) => query.isRefetching)}
        />
      ) : null}
    </Stack>
  );
}
