"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { Group, Stack, Text, ThemeIcon, VisuallyHidden } from "@peppermint/ui";
import { AddressBookIcon } from "@phosphor-icons/react/dist/csr/AddressBook";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CompassIcon } from "@phosphor-icons/react/dist/csr/Compass";
import { FileMagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/FileMagnifyingGlass";
import { HandshakeIcon } from "@phosphor-icons/react/dist/csr/Handshake";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { useCapabilities } from "@/config/access";
import type { CapabilityName } from "@/config/access";
import { useDashboardSummary } from "../dashboard.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import {
  TONE_COLOR,
  TONE_WORD,
  toneForAlert,
  type AlertBand,
} from "../dashboard.tone";
import type { DashboardSummary } from "../dashboard.types";
import { DashboardCard } from "./DashboardCard";
import { SectionState } from "./SectionState";
import classes from "./AttentionCard.module.css";
import type { DashboardSectionProps } from "./DashboardSection.types";

interface AlertSpec {
  key: keyof DashboardSummary["alerts"];
  label: string;
  /** The entity's icon — the same glyph it wears in the nav rail. */
  icon: ComponentType<{ size?: number }>;
  /** How serious the figure is when it is above zero. At zero every row is calm. */
  band: AlertBand;
  href: string;
  /**
   * The capability the DESTINATION PAGE checks — not the nav rail's. A row whose
   * page would answer "Access Forbidden" is not drawn. (The rail gates file
   * review on `fileReview`; the page itself gates on `documents`.)
   */
  capability: CapabilityName;
}

/** Most serious first; within a band, the order work is blocked in. */
const ALERTS: AlertSpec[] = [
  {
    key: "overdue_checklist_items",
    label: "Overdue checklist items",
    icon: ListChecksIcon,
    band: "critical",
    href: DASHBOARD_LINKS.checklists,
    capability: "checklists",
  },
  {
    key: "rejected_files",
    label: "Rejected files",
    icon: FileMagnifyingGlassIcon,
    band: "critical",
    href: DASHBOARD_LINKS.fileReview,
    capability: "documents",
  },
  {
    key: "blocked_checklist_items",
    label: "Blocked checklist items",
    icon: ListChecksIcon,
    band: "warning",
    href: DASHBOARD_LINKS.checklists,
    capability: "checklists",
  },
  {
    key: "stale_leads",
    label: "Stale leads",
    icon: AddressBookIcon,
    band: "warning",
    href: DASHBOARD_LINKS.leads,
    capability: "leads",
  },
  {
    key: "journeys_without_a_checklist",
    label: "Journeys without a checklist",
    icon: CompassIcon,
    band: "warning",
    href: DASHBOARD_LINKS.journeys,
    capability: "journeys",
  },
  {
    key: "due_soon_checklist_items",
    label: "Checklist items due soon",
    icon: ListChecksIcon,
    band: "info",
    href: DASHBOARD_LINKS.checklists,
    capability: "checklists",
  },
  {
    key: "files_awaiting_verification",
    label: "Files awaiting verification",
    icon: FileMagnifyingGlassIcon,
    band: "info",
    href: DASHBOARD_LINKS.fileReview,
    capability: "documents",
  },
  {
    key: "offers_awaiting_response",
    label: "Offers awaiting a reply",
    icon: HandshakeIcon,
    band: "info",
    href: DASHBOARD_LINKS.offers,
    capability: "offers",
  },
];

/**
 * Everything with a clock on it, one row each. Every row is a link to the list
 * where the work gets done; the count says how much is waiting there.
 *
 * The icon chip takes its colour from the count — red, orange or violet by how
 * serious the alert is, teal at zero — so the colour only ever repeats what the
 * number already says, and each row also carries the tone as a hidden word.
 */
export function AttentionCard({ filters }: DashboardSectionProps) {
  const caps = useCapabilities();
  const { data, isPending, isError, refetch, isRefetching } =
    useDashboardSummary(filters);
  const alerts = ALERTS.filter((spec) => caps[spec.capability]);

  return (
    <DashboardCard
      title="Needs attention"
      subtitle="Each row opens the list where you can act on it"
    >
      <SectionState
        isPending={isPending}
        isError={isError && !data}
        errorMessage="Couldn't load what needs attention."
        onRetry={() => refetch()}
        isRetrying={isRefetching}
        skeletonHeight={280}
      >
        <Stack gap={2}>
          {alerts.map((spec) => {
            const value = data?.alerts[spec.key] ?? 0;
            const tone = toneForAlert(value, spec.band);
            return (
              <Link key={spec.key} href={spec.href} className={classes.row}>
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <ThemeIcon
                      size={28}
                      radius="md"
                      variant="light"
                      color={TONE_COLOR[tone]}
                    >
                      <spec.icon size={15} aria-hidden />
                    </ThemeIcon>
                    <Text size="sm" truncate>
                      {spec.label}
                    </Text>
                  </Group>
                  <Group gap="xs" wrap="nowrap">
                    <Text
                      size="sm"
                      fw={600}
                      c={value === 0 ? "dimmed" : undefined}
                    >
                      {value.toLocaleString()}
                    </Text>
                    {/* The chip colour, as a word, for anyone who cannot see it. */}
                    <VisuallyHidden>{TONE_WORD[tone]}</VisuallyHidden>
                    <CaretRightIcon
                      size={13}
                      color="var(--mantine-color-dimmed)"
                      aria-hidden
                    />
                  </Group>
                </Group>
              </Link>
            );
          })}

          {data &&
          alerts.some((spec) => spec.key === "due_soon_checklist_items") ? (
            <Text size="xs" c="dimmed" pt="xs">
              Due soon: within {data.due_within_days} days.
            </Text>
          ) : null}
        </Stack>
      </SectionState>
    </DashboardCard>
  );
}
