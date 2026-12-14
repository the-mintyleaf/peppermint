"use client";

import { useEffect } from "react";
import { Box, Grid, SimpleGrid, Stack } from "@peppermint/ui";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

import { ProfileCard } from "@/components/profile";
import { useCapabilities } from "@/config/access";
import { RecordRemindersPanel } from "@/modules/admin/reminders/_shared/RecordRemindersPanel";

import { applicantDisplayName } from "../../../../applicants.labels";
import { ApplicantPhotoField } from "../../../../photograph";
import {
  ApplicantEducationCard,
  ApplicantLanguageTestsCard,
} from "../ApplicantEducationPanel";
import {
  ApplicantContactCard,
  ApplicantIdentityCard,
  ApplicantPersonalCard,
  ApplicantRecordCard,
} from "../ApplicantFactCards";
import {
  ApplicantEmergencyContactsCard,
  ApplicantFamilyCard,
} from "../ApplicantPeopleCards";
import type { OverviewTabProps } from "./OverviewTab.types";

/** The follow-ups block's id, so a "Follow up" next action can scroll to it. */
export const FOLLOW_UPS_ANCHOR = "follow-ups";

/**
 * Where every applicant opens, as a grid of cards. The wide column is the
 * work: what needs doing, then the follow-ups (the most frequent daily job),
 * then the lists people read now and then (education, tests, family). The
 * narrow column is the record: who they are, how to reach them, their papers
 * and how the file came to exist.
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

  const name = applicantDisplayName(applicant);
  // Admin changes the portrait here, uploaded on pick, instead of through the
  // five-step edit form. Frozen while archived.
  const photoControl =
    caps.applicantEdit && applicant.status !== "archived" ? (
      <ApplicantPhotoField
        applicantId={applicant.id}
        name={name}
        mode="immediate"
        hideLabel
      />
    ) : undefined;

  return (
    <Grid gap="md" align="flex-start">
      <Grid.Col span={{ base: 12, lg: 8 }}>
        <Stack gap="md">
          {attention}
          {caps.reminders ? (
            <Box
              id={FOLLOW_UPS_ANCHOR}
              tabIndex={-1}
              style={{ scrollMarginTop: 56, outline: "none" }}
            >
              <ProfileCard>
                <RecordRemindersPanel owner={{ applicant: applicant.id }} />
              </ProfileCard>
            </Box>
          ) : null}
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            <ApplicantEducationCard applicant={applicant} />
            <ApplicantLanguageTestsCard applicant={applicant} />
            <ApplicantFamilyCard applicant={applicant} />
            <ApplicantEmergencyContactsCard applicant={applicant} />
          </SimpleGrid>
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ base: 12, lg: 4 }}>
        <Stack gap="md">
          <ApplicantPersonalCard
            applicant={applicant}
            photoControl={photoControl}
          />
          <ApplicantContactCard applicant={applicant} />
          <ApplicantIdentityCard applicant={applicant} />
          <ApplicantRecordCard applicant={applicant} />
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
