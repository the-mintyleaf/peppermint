"use client";

import { ModuleErrorBoundary } from "@peppermint/admin";
import {
  Grid,
  ModalPaper,
  ModuleHeader,
  Stack,
  useQueryClient,
} from "@peppermint/ui";
import { useCapabilities } from "@/config/access";
import { applicantsQueryKeys } from "@/modules/admin/applicants/applicants.queryKeys";
import { dueRemindersKey } from "@/modules/admin/reminders/reminders.queryKeys";
import { useDashboardFilters, useDashboardSummary } from "../dashboard.hooks";
import { AttentionCard } from "../components/AttentionCard";
import { DashboardGreeting } from "../components/DashboardGreeting";
import { DashboardHeaderControls } from "../components/DashboardHeaderControls";
import { DestinationsCard } from "../components/DestinationsCard";
import { FollowUpsCard } from "../components/FollowUpsCard";
import { KpiRow } from "../components/KpiRow";
import { PipelineCard } from "../components/PipelineCard";
import { RecentApplicantsCard } from "../components/RecentApplicantsCard";
import classes from "./DashboardOverview.module.css";

/**
 * Every cache root Refresh has to reach. `["dashboard"]` covers the two
 * dashboard requests; follow-ups and the applicant reads sit under their own
 * roots, and a prefix match from here would never find them.
 */
const REFRESH_KEYS = [
  ["dashboard"],
  dueRemindersKey(),
  applicantsQueryKeys.all,
] as const;

const WIDE = { base: 12, lg: 8 } as const;
const NARROW = { base: 12, lg: 4 } as const;

/**
 * The admin home: one page, read top to bottom.
 *
 * 1. How big is the office — four totals (`KpiRow`).
 * 2. Where the work sits — the pipeline by stage, and the destinations.
 * 3. What needs a person — the alerts, and the follow-ups that are due.
 * 4. Who just joined — the newest applicants.
 *
 * Every card links to the page that owns its data; the detail lives there, not
 * here. Each card owns its own request state behind its own error boundary, so
 * a slow or failing card never blanks the rest of the page.
 */
export function DashboardOverview() {
  const filters = useDashboardFilters();
  const { reminders: canUseReminders } = useCapabilities();
  const queryClient = useQueryClient();
  // Only for its fetch time — the cards read the same cached entry.
  const { dataUpdatedAt, isError } = useDashboardSummary(filters);
  const resetKeys = [filters.fiscalYear, filters.country];

  const refreshAll = () => {
    REFRESH_KEYS.forEach((queryKey) => {
      void queryClient.invalidateQueries({ queryKey });
    });
  };

  return (
    <>
      <ModuleHeader breadcrumbItems={[{ label: "Home", href: "/admin" }]} />

      {/* `ModalPaper` is a fixed-height box that clips; this page scrolls
          inside it. */}
      <ModalPaper
        withBorder
        className={classes.page}
        style={{ overflowY: "auto" }}
      >
        <Stack gap="lg" p="lg">
          <DashboardGreeting
            fetchedAt={dataUpdatedAt}
            isError={isError}
            controls={
              <DashboardHeaderControls
                fiscalYear={filters.fiscalYear}
                country={filters.country}
                onFiscalYearChange={filters.setFiscalYear}
                onCountryChange={filters.setCountry}
                onRefresh={refreshAll}
              />
            }
          />

          <ModuleErrorBoundary resetKeys={resetKeys}>
            <KpiRow filters={filters} />
          </ModuleErrorBoundary>

          <Grid gap="md">
            <Grid.Col span={WIDE}>
              <ModuleErrorBoundary resetKeys={resetKeys}>
                <PipelineCard filters={filters} />
              </ModuleErrorBoundary>
            </Grid.Col>
            <Grid.Col span={NARROW}>
              <ModuleErrorBoundary resetKeys={resetKeys}>
                <DestinationsCard filters={filters} />
              </ModuleErrorBoundary>
            </Grid.Col>

            <Grid.Col span={canUseReminders ? NARROW : 12}>
              <ModuleErrorBoundary resetKeys={resetKeys}>
                <AttentionCard filters={filters} />
              </ModuleErrorBoundary>
            </Grid.Col>
            {canUseReminders ? (
              <Grid.Col span={WIDE}>
                <ModuleErrorBoundary resetKeys={resetKeys}>
                  <FollowUpsCard />
                </ModuleErrorBoundary>
              </Grid.Col>
            ) : null}

            <Grid.Col span={12}>
              <ModuleErrorBoundary resetKeys={resetKeys}>
                <RecentApplicantsCard filters={filters} />
              </ModuleErrorBoundary>
            </Grid.Col>
          </Grid>
        </Stack>
      </ModalPaper>
    </>
  );
}
