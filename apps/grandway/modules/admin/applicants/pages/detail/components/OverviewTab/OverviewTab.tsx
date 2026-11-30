"use client";

import { useEffect } from "react";
import { Box, Stack } from "@peppermint/ui";

import { ProfileLayout, ProfileSidebar } from "@/components/profile";
import { useCapabilities } from "@/config/access";
import { RecordRemindersPanel } from "@/modules/admin/reminders/_shared/RecordRemindersPanel";

import { applicantDisplayName } from "../../../../applicants.labels";
import {
  ApplicantPhotoField,
  useApplicantPhotograph,
} from "../../../../photograph";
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
    document
      .getElementById(FOLLOW_UPS_ANCHOR)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    onScrolled?.();
  }, [scrollToFollowUps, onScrolled]);
  // Two requests (find the file, fetch its bytes), cached for the session; a
  // failure falls back to initials inside `ProfileSidebar`.
  const photograph = useApplicantPhotograph(applicant.id);

  return (
    <ProfileLayout
      sidebar={
        <ProfileSidebar
          name={applicantDisplayName(applicant)}
          avatarSrc={photograph.url}
          avatarLoading={photograph.isLoading}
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
          <Box id={FOLLOW_UPS_ANCHOR} style={{ scrollMarginTop: 16 }}>
            <RecordRemindersPanel owner={{ applicant: applicant.id }} />
          </Box>
        ) : null}
        <ApplicantPassportFamilyPanel applicant={applicant} />
        <ApplicantEducationPanel applicant={applicant} />
      </Stack>
    </ProfileLayout>
  );
}
