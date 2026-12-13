"use client";

import { Group, Progress, Stack, Text } from "@peppermint/ui";
import { useCountries } from "@/modules/admin/institutions/institutions.hooks";
import { useApplicantsByCountry } from "../dashboard.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import { DashboardCard } from "./DashboardCard";
import { SectionState } from "./SectionState";
import type { DashboardSectionProps } from "./DashboardSection.types";

/**
 * One country costs one request (there is no group-by endpoint — `country` is a
 * filter on `/applicants/`), so the catalogue is counted up to this many
 * countries and no further.
 */
const MAX_COUNTED = 12;
/** Rows shown, largest first. */
const MAX_SHOWN = 6;

/**
 * Where the applicants are going: the busiest destinations, ranked. Bars are
 * scaled against the largest and all one colour — there is no "good"
 * destination, so the length and the number carry the meaning.
 *
 * A country whose count has not landed is not a row yet; it is never drawn at
 * zero because its request is still in flight.
 */
export function DestinationsCard({ filters }: DashboardSectionProps) {
  const { data: countries, isPending, isError, refetch } = useCountries();
  const counted = (countries ?? []).slice(0, MAX_COUNTED);
  const results = useApplicantsByCountry(counted, filters.fiscalYear);

  const settled = counted
    .map((country, index) => ({
      id: country.id,
      name: country.name,
      count: results[index]?.data,
    }))
    .filter(
      (row): row is { id: string; name: string; count: number } =>
        row.count !== undefined,
    );
  const rows = settled
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, MAX_SHOWN);

  const isCounting = results.some((result) => result.isPending);
  const failed = results.filter((result) => result.isError && !result.data);
  const failedCount = failed.length;
  // No row to show and at least one country uncounted: that is "we could not
  // ask", which must not read as "there are none".
  const countsFailed = rows.length === 0 && failedCount > 0;
  const largest = rows[0]?.count ?? 0;
  const withApplicants = settled.filter((row) => row.count > 0).length;

  return (
    <DashboardCard
      title="Destinations"
      subtitle="Applicants per destination country"
      href={DASHBOARD_LINKS.applicants}
      linkLabel="Open applicants"
    >
      <SectionState
        isPending={isPending || (isCounting && rows.length === 0)}
        isError={(isError && !countries) || countsFailed}
        errorMessage="Couldn't load the destinations."
        onRetry={() => {
          if (isError) void refetch();
          failed.forEach((result) => void result.refetch());
        }}
        isRetrying={failed.some((result) => result.isRefetching)}
        isEmpty={rows.length === 0}
        emptyMessage="No applicant has a destination yet."
        skeletonHeight={280}
      >
        <Stack gap="md">
          {rows.map((row) => (
            <Stack key={row.id} gap={6}>
              <Group justify="space-between" wrap="nowrap" gap="xs">
                <Text size="sm" truncate>
                  {row.name}
                </Text>
                <Text size="sm" fw={600}>
                  {row.count.toLocaleString()}
                </Text>
              </Group>
              <Progress
                value={(row.count / largest) * 100}
                size="sm"
                radius="xl"
                aria-hidden
              />
            </Stack>
          ))}

          <Text size="xs" c="dimmed">
            {withApplicants > rows.length
              ? `Top ${rows.length} of ${withApplicants} destinations with applicants`
              : `${withApplicants} ${withApplicants === 1 ? "destination" : "destinations"} with applicants`}
            {failedCount > 0 ? ` · ${failedCount} couldn't be counted` : ""}
            {(countries?.length ?? 0) > MAX_COUNTED
              ? ` · first ${MAX_COUNTED} of ${countries?.length} countries counted`
              : ""}
          </Text>
        </Stack>
      </SectionState>
    </DashboardCard>
  );
}
