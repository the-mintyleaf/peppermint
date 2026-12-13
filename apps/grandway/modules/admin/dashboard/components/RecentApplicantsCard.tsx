"use client";

import Link from "next/link";
import {
  Anchor,
  Avatar,
  Badge,
  Group,
  Stack,
  Table,
  Text,
} from "@peppermint/ui";
import { applicantWorkspaceHref } from "@/lib/applicantLinks";
import {
  STATUS_COLORS,
  STATUS_LABELS,
} from "@/modules/admin/applicants/applicants.labels";
import type { Applicant } from "@/modules/admin/applicants/applicants.types";
import { useRecentApplicants } from "../dashboard.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import { formatSince } from "../dashboard.utils";
import { DashboardCard } from "./DashboardCard";
import { SectionState } from "./SectionState";
import type { DashboardSectionProps } from "./DashboardSection.types";

const VISIBLE_ROWS = 6;

/** Destinations come from journeys, so a brand-new applicant has none yet. */
function destinationLabel(applicant: Applicant): string {
  const names = Array.from(
    new Set(
      applicant.destinations
        .map(
          (destination) =>
            destination.country_name || destination.target_country,
        )
        .filter(Boolean),
    ),
  );
  if (names.length === 0) return "—";
  if (names.length <= 2) return names.join(", ");
  return `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

function primaryNumber(applicant: Applicant): string {
  const numbers = applicant.contact_numbers;
  return (
    (numbers.find((entry) => entry.is_primary) ?? numbers[0])?.number ?? "—"
  );
}

function ApplicantRow({ applicant }: { applicant: Applicant }) {
  return (
    <Table.Tr>
      <Table.Td>
        <Group gap="sm" wrap="nowrap">
          <Avatar
            size={30}
            radius="xl"
            name={applicant.full_name}
            color="initials"
            aria-hidden
          />
          <Stack gap={0} style={{ minWidth: 0 }}>
            <Anchor
              component={Link}
              href={applicantWorkspaceHref(applicant.id)}
              size="sm"
              fw={500}
              c="var(--mantine-color-text)"
              truncate
            >
              {applicant.full_name}
            </Anchor>
            {applicant.email ? (
              <Text size="xs" c="dimmed" truncate>
                {applicant.email}
              </Text>
            ) : null}
          </Stack>
        </Group>
      </Table.Td>
      <Table.Td>{primaryNumber(applicant)}</Table.Td>
      <Table.Td>{destinationLabel(applicant)}</Table.Td>
      <Table.Td>{applicant.assigned_to?.display_name ?? "Unassigned"}</Table.Td>
      <Table.Td>{formatSince(applicant.created_at)}</Table.Td>
      <Table.Td>
        <Badge
          size="sm"
          radius="sm"
          variant="light"
          color={STATUS_COLORS[applicant.status]}
        >
          {STATUS_LABELS[applicant.status]}
        </Badge>
      </Table.Td>
    </Table.Tr>
  );
}

/**
 * The newest applicants. `/applicants/` is newest-first by contract with no
 * client-controlled ordering, so this is its first page — no sort is sent. The
 * name opens the applicant; the header arrow opens the full list.
 */
export function RecentApplicantsCard({ filters }: DashboardSectionProps) {
  const { data, isPending, isError, refetch, isRefetching } =
    useRecentApplicants(filters, null, VISIBLE_ROWS);
  const rows = data?.data ?? [];
  const total = data?.meta.total ?? 0;

  return (
    <DashboardCard
      title="Recent applicants"
      subtitle={
        total > rows.length
          ? `The ${rows.length} newest of ${total.toLocaleString()}`
          : "Newest first"
      }
      href={DASHBOARD_LINKS.applicants}
      linkLabel="Open applicants"
    >
      <SectionState
        isPending={isPending}
        isError={isError && !data}
        errorMessage="Couldn't load applicants."
        onRetry={() => refetch()}
        isRetrying={isRefetching}
        isEmpty={rows.length === 0}
        emptyMessage="No applicants here yet."
        skeletonHeight={300}
      >
        <Table.ScrollContainer minWidth={720}>
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Applicant</Table.Th>
                <Table.Th>Phone</Table.Th>
                <Table.Th>Destination</Table.Th>
                <Table.Th>Assigned to</Table.Th>
                <Table.Th>Added</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((applicant) => (
                <ApplicantRow key={applicant.id} applicant={applicant} />
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </SectionState>
    </DashboardCard>
  );
}
