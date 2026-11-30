"use client";

import { SegmentedControl, Stack } from "@peppermint/ui";

import type { ActivityView } from "@/lib/applicantLinks";
import { ApplicantAlertsPanel } from "@/modules/admin/notifications/_shared/ApplicantAlertsPanel";

import { ApplicantHistoryPanel } from "../ApplicantHistoryPanel";
import { ApplicantNotesPanel } from "../ApplicantNotesPanel";
import type { ActivityTabProps } from "./ActivityTab.types";

const VIEWS: { value: ActivityView; label: string }[] = [
  { value: "notes", label: "Notes" },
  { value: "alerts", label: "Alerts" },
  { value: "history", label: "History" },
];

/**
 * What was said and what happened: notes (where people write, so first),
 * alerts and the record's history. Three views of one tab rather than one
 * merged feed: the three come from separate paginated sources, and a merge
 * would pass partial data off as complete.
 */
export function ActivityTab({
  applicant,
  view,
  onViewChange,
}: ActivityTabProps) {
  return (
    <Stack gap="md">
      <SegmentedControl
        size="xs"
        value={view}
        onChange={(value) => onViewChange(value as ActivityView)}
        data={VIEWS}
        style={{ alignSelf: "flex-start" }}
        aria-label="Activity view"
      />
      {view === "notes" ? <ApplicantNotesPanel applicant={applicant} /> : null}
      {view === "alerts" ? (
        <ApplicantAlertsPanel applicantId={applicant.id} />
      ) : null}
      {view === "history" ? (
        <ApplicantHistoryPanel applicantId={applicant.id} />
      ) : null}
    </Stack>
  );
}
