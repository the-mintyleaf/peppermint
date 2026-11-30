"use client";

import { useEffect } from "react";
import { Box, Stack } from "@peppermint/ui";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

import { ProfileLayout, ProfileSidebar } from "@/components/profile";
import { useCapabilities } from "@/config/access";
import { RecordRemindersPanel } from "@/modules/admin/reminders/_shared/RecordRemindersPanel";

import { applicantDisplayName } from "../../../../applicants.labels";
import { ApplicantPhotoField } from "../../../../photograph";
import { ApplicantEducationPanel } from "../ApplicantEducationPanel";
import { ApplicantOverviewPanel } from "../ApplicantOverviewPanel";
import { ApplicantPassportFamilyPanel } from "../ApplicantPassportFamilyPanel";
import type { OverviewTabProps } from "./OverviewTab.types";

/** The follow-ups block's id, so a "Follow up" next action can scroll to it. */
export const FOLLOW_UPS_ANCHOR = "follow-ups";

/**
 * Where every applicant opens. What needs doing comes first, then the
 * follow-ups (the most frequent daily job), then the record people read now
 * and then: passport and family, education and tests. The sidebar keeps the
 * identity, numbers, contact, address and record facts.
 */
export function OverviewTab({
  applicant,
  attention,
  scrollToFollowUps,
  onScrolled,
}: OverviewTabProps) {
  const caps = useCapabilities();
  // Runs after this tab has mounted, so the block exists even when the
  // request came from another tab.
  useEffect(() => {
    if (!scrollToFollowUps) return;
    const block = document.getElementById(FOLLOW_UPS_ANCHOR);
    block?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    // Move focus too, so a keyboard or screen-reader user lands there.
    block?.focus({ preventScroll: true });
    onScrolled?.();
  }, [scrollToFollowUps, onScrolled]);

  return (
    // Cancels the tab panel's padding so this tab's two panes run edge to
    // edge like the old page (the divider meets the tab strip) and the
    // content inset matches the other tabs' 16px.
    <Box m="calc(var(--mantine-spacing-md) * -1)">
      <ProfileLayout
        sidebar={
          <ProfileSidebar
            name={applicantDisplayName(applicant)}
            // The workspace header already shows the photo and name.
            hideIdentity
            fields={<ApplicantOverviewPanel applicant={applicant} />}
            actions={
              // Admin changes the portrait here, uploaded on pick, instead of
              // through the five-step edit form. Frozen while archived.
              caps.applicantEdit && applicant.status !== "archived" ? (
                <ApplicantPhotoField
                  applicantId={applicant.id}
                  name={applicantDisplayName(applicant)}
                  mode="immediate"
                  hideLabel
                />
              ) : undefined
            }
          />
        }
      >
        <Stack gap="xl" p="md">
          {attention}
          {caps.reminders ? (
            <Box
              id={FOLLOW_UPS_ANCHOR}
              tabIndex={-1}
              style={{ scrollMarginTop: 16, outline: "none" }}
            >
              <RecordRemindersPanel owner={{ applicant: applicant.id }} />
            </Box>
          ) : null}
          <ApplicantPassportFamilyPanel applicant={applicant} />
          <ApplicantEducationPanel applicant={applicant} />
        </Stack>
      </ProfileLayout>
    </Box>
  );
}
