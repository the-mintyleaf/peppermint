"use client";

import { useEffect } from "react";
import { Box, Grid, Stack } from "@peppermint/ui";

import { ProfileCard } from "@/components/profile";
import type { ActivityView } from "@/lib/applicantLinks";
import { ApplicantAlertsPanel } from "@/modules/admin/notifications/_shared/ApplicantAlertsPanel";

import { ApplicantHistoryPanel } from "../ApplicantHistoryPanel";
import { ApplicantNotesPanel } from "../ApplicantNotesPanel";
import type { ActivityTabProps } from "./ActivityTab.types";

/** The note box's id, so the header's "Add note" can put the cursor in it. */
const NOTE_BOX_ID = "applicant-note-box";

/** Each card's anchor, so a `?view=` link lands on the card it names. */
const VIEW_ANCHORS: Record<ActivityView, string> = {
  notes: "applicant-notes",
  history: "applicant-activity",
  alerts: "applicant-alerts",
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * What was said and what happened, on one screen: the notes feed (where
 * people write, so it gets the wide column and the note box on top), beside
 * the record's activity and your alerts about it. Three cards rather than one
 * merged feed: they come from separate paginated sources, and a merge would
 * pass partial data off as complete.
 */
export function ActivityTab({
  applicant,
  view,
  focusComposer,
  onComposerFocused,
}: ActivityTabProps) {
  // Runs after this tab has mounted, so the note box exists even when the
  // request came from another tab.
  useEffect(() => {
    if (!focusComposer) return;
    document.getElementById(NOTE_BOX_ID)?.focus();
    onComposerFocused?.();
  }, [focusComposer, onComposerFocused]);

  // A link that names the activity or the alerts lands on that card.
  useEffect(() => {
    if (view === "notes") return;
    const card = document.getElementById(VIEW_ANCHORS[view]);
    card?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    card?.focus({ preventScroll: true });
  }, [view]);

  return (
    <Grid gap="md" align="flex-start">
      <Grid.Col span={{ base: 12, lg: 7 }}>
        <ApplicantNotesPanel
          applicant={applicant}
          id={VIEW_ANCHORS.notes}
          composerId={NOTE_BOX_ID}
        />
      </Grid.Col>
      <Grid.Col span={{ base: 12, lg: 5 }}>
        <Stack gap="md">
          <ApplicantHistoryPanel
            applicantId={applicant.id}
            id={VIEW_ANCHORS.history}
          />
          <Box
            id={VIEW_ANCHORS.alerts}
            tabIndex={-1}
            style={{ scrollMarginTop: 56, outline: "none" }}
          >
            <ProfileCard>
              <ApplicantAlertsPanel applicantId={applicant.id} />
            </ProfileCard>
          </Box>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
