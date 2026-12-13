"use client";

import { useMemo } from "react";
import { dayjs } from "@peppermint/ui";

import { useCapabilities } from "@/config/access";
import { useJourneyList } from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import {
  TERMINAL_JOURNEY_STAGES,
  applicantJourneysListParams,
} from "@/modules/admin/applicant-journeys/applicantJourneys.params";
import { applicantWorklistListParams } from "@/modules/admin/checklists/checklists.params";
import { useChecklistsList } from "@/modules/admin/checklists/checklists.hooks";
import { useApplicantOffers } from "@/modules/admin/offers/offers.hooks";
import { useReminderList } from "@/modules/admin/reminders/reminders.hooks";
import { nepalToday } from "@/modules/admin/reminders/reminders.utils";
import type { ApplicantFilesResult } from "@/modules/admin/uploaded-files/uploadedFiles.types";

import type { ApplicantDetail } from "../../applicants.types";
import type {
  ApplicantNextAction,
  ApplicantNextActionsResult,
  NextActionInputs,
} from "./ApplicantDetail.types";

/** At most this many follow-up rows; the rest are one "+n more" row. */
const MAX_REMINDER_ROWS = 3;

const shortDate = (iso: string) => dayjs(iso).format("MMM D, YYYY");
const oneLine = (text: string) => {
  const line = text.split("\n")[0].trim();
  return line.length > 60 ? `${line.slice(0, 57)}…` : line;
};

function reminderActions(
  reminders: NonNullable<NextActionInputs["reminders"]>,
  today: string,
): ApplicantNextAction[] {
  const due = reminders
    .filter((r) => r.status === "active" && r.due_date <= today)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const rows: ApplicantNextAction[] = due
    .slice(0, MAX_REMINDER_ROWS)
    .map((r) => ({
      kind: "reminder_due",
      label: `Follow up: ${oneLine(r.note)}`,
      detail:
        r.due_date < today ? `Was due ${shortDate(r.due_date)}` : "Due today",
      tone: r.due_date < today ? "red" : "orange",
      target: { kind: "follow-ups" },
    }));
  if (due.length > MAX_REMINDER_ROWS) {
    rows.push({
      kind: "reminder_due",
      label: `${due.length - MAX_REMINDER_ROWS} more reminders due`,
      tone: "gray",
      target: { kind: "follow-ups" },
      count: due.length - MAX_REMINDER_ROWS,
    });
  }
  return rows;
}

function offerActions(
  offers: NonNullable<NextActionInputs["offers"]>,
): ApplicantNextAction[] {
  return offers
    .filter((o) => o.status === "issued")
    .sort(
      (a, b) =>
        Number(b.is_response_overdue) - Number(a.is_response_overdue) ||
        (a.response_deadline ?? "9999").localeCompare(
          b.response_deadline ?? "9999",
        ),
    )
    .map((o) => ({
      kind: "offer_reply_due",
      label: `Record the decision: ${o.institution_name || "offer"}`,
      detail: o.response_deadline
        ? `${o.is_response_overdue ? "Deadline was" : "Reply by"} ${shortDate(o.response_deadline)}`
        : "Awaiting the applicant's reply",
      tone: o.is_response_overdue ? "red" : "orange",
      target: {
        kind: "link",
        state: { tab: "journeys", journey: o.journey, offer: o.id },
      },
    }));
}

function journeyActions(
  journeys: NonNullable<NextActionInputs["journeys"]>,
  worklists: NextActionInputs["worklists"],
): ApplicantNextAction[] {
  const open = journeys.filter((j) => !TERMINAL_JOURNEY_STAGES.has(j.stage));
  const toJourney = (id: string, section?: "worklist") => ({
    kind: "link" as const,
    state: { tab: "journeys" as const, journey: id, section },
  });
  const incomplete: ApplicantNextAction[] = open
    .filter((j) => !j.target_country)
    .map((j) => ({
      kind: "journey_incomplete",
      label: `Set the destination for the journey added ${shortDate(j.created_at)}`,
      detail: "Then choose its checklist",
      tone: "blue",
      // The Checklist section asks for the destination and the checklist together.
      target: toJourney(j.id, "worklist"),
    }));
  // Without the worklists, "missing" can't be told from "not loaded yet".
  if (!worklists) return incomplete;
  const byJourney = new Map(worklists.map((w) => [w.journey, w]));
  const missing: ApplicantNextAction[] = open
    .filter((j) => j.target_country && !byJourney.has(j.id))
    .map((j) => ({
      kind: "worklist_missing",
      label: `Choose a checklist: ${j.target_country}`,
      tone: "blue",
      target: toJourney(j.id, "worklist"),
    }));
  const outstanding: ApplicantNextAction[] = open.flatMap((j) => {
    const w = byJourney.get(j.id);
    if (!w) return [];
    const left = w.progress.required_total - w.progress.required_resolved;
    if (left <= 0) return [];
    return [
      {
        kind: "worklist_outstanding",
        label: `${left} required ${left === 1 ? "item" : "items"} outstanding: ${j.target_country || "journey"}`,
        detail: w.progress.blocked
          ? `${w.progress.blocked} blocked`
          : undefined,
        tone: w.progress.blocked ? "orange" : "gray",
        target: toJourney(j.id, "worklist"),
      },
    ];
  });
  return [...incomplete, ...missing, ...outstanding];
}

/**
 * What this applicant needs next, most urgent first. Pure, so the order can be
 * checked without a page: follow-ups due, offers awaiting a decision, journeys
 * with no destination, journeys with no worklist, outstanding required items,
 * the first journey, files to verify. A source still loading or failed (null)
 * contributes nothing, never a false "all clear".
 */
export function deriveNextActions(
  inputs: NextActionInputs,
): ApplicantNextAction[] {
  if (inputs.archived) return [];
  const actions: ApplicantNextAction[] = [];
  if (inputs.reminders)
    actions.push(...reminderActions(inputs.reminders, inputs.today));
  if (inputs.offers) actions.push(...offerActions(inputs.offers));
  if (inputs.journeys) {
    actions.push(...journeyActions(inputs.journeys, inputs.worklists));
    if (inputs.journeys.length === 0) {
      actions.push({
        kind: "first_journey",
        label: "Add the first journey",
        detail: "A study objective to work towards",
        tone: "blue",
        target: { kind: "new-journey" },
      });
    }
  }
  if (inputs.pendingFiles) {
    actions.push({
      kind: "files_to_verify",
      label: `Verify ${inputs.pendingFiles} ${inputs.pendingFiles === 1 ? "file" : "files"}`,
      tone: "gray",
      target: { kind: "link", state: { tab: "files" } },
    });
  }
  return actions;
}

/**
 * The next actions from the same queries the tabs read (shared cache keys, so
 * nothing is fetched twice). `files` is the workspace's cross-owner fan-out;
 * it only counts for a role that may verify.
 */
export function useApplicantNextActions(
  applicant: ApplicantDetail,
  files: ApplicantFilesResult,
): ApplicantNextActionsResult {
  const caps = useCapabilities();
  const reminders = useReminderList({
    applicant: applicant.id,
    page_size: 100,
  });
  const offers = useApplicantOffers(applicant.id);
  const journeys = useJourneyList(applicantJourneysListParams(applicant.id));
  const worklists = useChecklistsList(
    applicantWorklistListParams(applicant.id),
  );

  const remindersOn = caps.reminders;
  // Past the first page of journeys, files and work on older journeys go
  // unchecked, so the file count would read as complete when it isn't.
  const journeysTruncated =
    (journeys.data?.meta.total ?? 0) > (journeys.data?.data.length ?? 0);
  const actions = useMemo(
    () =>
      deriveNextActions({
        today: nepalToday(),
        archived: applicant.status === "archived",
        reminders: remindersOn ? (reminders.data?.data ?? null) : [],
        offers: offers.data?.data ?? null,
        journeys: journeys.data?.data ?? null,
        worklists: worklists.data
          ? worklists.data.data.filter((w) => w.status === "active")
          : null,
        pendingFiles:
          caps.fileReview &&
          !journeysTruncated &&
          !files.isLoading &&
          files.failedOwners.length === 0
            ? files.pending.length
            : null,
      }),
    [
      applicant.status,
      remindersOn,
      reminders.data,
      offers.data,
      journeys.data,
      worklists.data,
      caps.fileReview,
      files.isLoading,
      files.failedOwners.length,
      files.pending.length,
      journeysTruncated,
    ],
  );

  const failedSources = [
    remindersOn && reminders.isError ? "reminders" : null,
    offers.isError ? "offers" : null,
    journeys.isError ? "journeys" : null,
    worklists.isError ? "checklists" : null,
    caps.fileReview && files.failedOwners.length > 0 ? "files" : null,
  ].filter((s): s is string => s !== null);

  return {
    actions,
    isLoading:
      (remindersOn && reminders.isLoading) ||
      offers.isLoading ||
      journeys.isLoading ||
      worklists.isLoading,
    failedSources,
    partialNote: journeysTruncated
      ? `Only the ${journeys.data?.data.length ?? 0} most recent journeys are checked.`
      : null,
    retry: () => {
      if (reminders.isError) void reminders.refetch();
      if (offers.isError) void offers.refetch();
      if (journeys.isError) void journeys.refetch();
      if (worklists.isError) void worklists.refetch();
      files.refetchFailed();
    },
  };
}
