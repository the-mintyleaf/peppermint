"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Center,
  Group,
  Loader,
  ModalPaper,
  ModuleHeader,
  Stack,
  Text,
} from "@peppermint/ui";
import { ArchiveIcon } from "@phosphor-icons/react/dist/csr/Archive";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowCounterClockwise";

import { ProfileTabs, type ProfileTab } from "@/components/profile";
import { RequireLeadAccess } from "@/components/RequireLeadAccess";
import { useCapabilities } from "@/config/access";
import type { WorkspaceTab } from "@/lib/applicantLinks";
import { getApiError } from "@/lib/authErrorMessages";
import { useJourneyList } from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import { applicantJourneysListParams } from "@/modules/admin/applicant-journeys/applicantJourneys.params";
import { useApplicantOffers } from "@/modules/admin/offers/offers.hooks";
import { useApplicantFiles } from "@/modules/admin/uploaded-files/uploadedFiles.hooks";
import type {
  ApplicantFilesResult,
  FileOwnerRef,
} from "@/modules/admin/uploaded-files/uploadedFiles.types";

import { useApplicantDetail } from "../../applicants.hooks";
import { applicantDisplayName } from "../../applicants.labels";
import { useApplicantLifecycleActions } from "../../applicants.lifecycle";
import type { ApplicantDetail as ApplicantDetailRecord } from "../../applicants.types";
import { ApplicantStatusSwitch } from "../list/components/ApplicantStatusSwitch";
import {
  useWorkspaceFileOwners,
  useWorkspaceUrlState,
  type WorkspaceUrlState,
} from "./ApplicantDetail.hooks";
import type {
  ApplicantNextAction,
  ApplicantWorkspaceProps,
  ArchivedBannerProps,
} from "./ApplicantDetail.types";
import { useApplicantNextActions } from "./ApplicantDetail.nextActions";
import { ActivityTab } from "./components/ActivityTab";
import {
  ApplicantAttentionList,
  NextActionButton,
} from "./components/ApplicantAttentionList";
import { ApplicantAssigneeControl } from "./components/ApplicantAssigneeControl";
import { FilesTab } from "./components/FilesTab";
import { JourneysTab, NewJourneyModal } from "./components/JourneysTab";
import { OverviewTab } from "./components/OverviewTab";
import { WorkspaceHeader } from "./components/WorkspaceHeader";

/**
 * The page-level anchor for an archived ("deleted") file: says plainly that
 * nothing was erased, what is frozen, and — for an Admin — offers Restore
 * right here. A Lead Manager sees the same facts and who can undo it.
 */
function ArchivedBanner({ applicant }: ArchivedBannerProps) {
  const lifecycle = useApplicantLifecycleActions(applicant);
  return (
    <Box p="md" pb={0}>
      <Alert
        color="gray"
        variant="light"
        icon={<ArchiveIcon size={18} aria-hidden />}
        title="This applicant is archived (deleted)"
      >
        <Group justify="space-between" align="flex-end" gap="sm">
          <Text size="sm">
            Nothing was erased. Notes are read-only and the file can&apos;t be
            assigned until it is restored
            {lifecycle.canRestore ? "." : " — ask an Admin to restore it."}
          </Text>
          {lifecycle.canRestore ? (
            <Button
              size="xs"
              variant="default"
              leftSection={<ArrowCounterClockwiseIcon size={14} aria-hidden />}
              onClick={lifecycle.confirmRestore}
            >
              Restore applicant
            </Button>
          ) : null}
        </Group>
      </Alert>
    </Box>
  );
}

/**
 * The tab bar. Four questions: what's next (Overview), where each study plan
 * stands (Journeys), what's on file (Files & documents), what was said and
 * done (Notes & activity). A role that can't read documents gets "Files", so
 * the name discloses nothing (`documents/INTEGRATION.md` §1).
 */
function getWorkspaceTabs(
  applicant: ApplicantDetailRecord,
  url: WorkspaceUrlState,
  overview: { attention: ReactNode; scroll: boolean; onScrolled: () => void },
  files: { owners: FileOwnerRef[]; result: ApplicantFilesResult },
  canReadDocuments: boolean,
  journeyCount: number | undefined,
): ProfileTab[] {
  return [
    {
      value: "overview",
      label: "Overview",
      panel: (
        <OverviewTab
          applicant={applicant}
          attention={overview.attention}
          scrollToFollowUps={overview.scroll}
          onScrolled={overview.onScrolled}
        />
      ),
    },
    {
      value: "journeys",
      label: "Journeys",
      count: journeyCount || undefined,
      panel: (
        <JourneysTab
          applicant={applicant}
          journeyId={url.journeyId}
          section={url.section}
          offerId={url.offerId}
          onChange={url.set}
        />
      ),
    },
    {
      value: "files",
      label: canReadDocuments ? "Files & documents" : "Files",
      panel: (
        <FilesTab
          applicant={applicant}
          owners={files.owners}
          files={files.result}
        />
      ),
    },
    {
      value: "activity",
      label: "Notes & activity",
      panel: (
        <ActivityTab
          applicant={applicant}
          view={url.view}
          onViewChange={(view) => url.set({ view })}
        />
      ),
    },
  ];
}

/**
 * The applicant's workspace: identity and the next action on top, then four
 * tabs. Everything an applicant's daily work needs happens here; the open tab,
 * journey and section live in the URL (`useWorkspaceUrlState`).
 */
function ApplicantWorkspace({ applicant }: ApplicantWorkspaceProps) {
  const url = useWorkspaceUrlState();
  const { documents: canReadDocuments, fileReview } = useCapabilities();
  const { canRestore } = useApplicantLifecycleActions(applicant);
  const journeys = useJourneyList(applicantJourneysListParams(applicant.id));
  const offers = useApplicantOffers(applicant.id);
  const owners = useWorkspaceFileOwners(applicant.id, offers.data?.data);
  // The cross-owner fan-out feeds the Files tab and an Admin's review count;
  // a Lead Manager on another tab needs none of it.
  const fanOut = url.tab === "files" || fileReview;
  const files = useApplicantFiles(fanOut ? owners : []);
  const next = useApplicantNextActions(applicant, files);
  const [creatingJourney, setCreatingJourney] = useState(false);
  const [scrollToFollowUps, setScrollToFollowUps] = useState(false);
  const clearScroll = useCallback(() => setScrollToFollowUps(false), []);
  const displayName = applicantDisplayName(applicant);
  const archived = applicant.status === "archived";

  const act = (action: ApplicantNextAction) => {
    const { target } = action;
    if (target.kind === "link") url.set(target.state);
    else if (target.kind === "new-journey") setCreatingJourney(true);
    else {
      if (url.tab !== "overview") url.set({ tab: "overview" });
      // Overview scrolls once it has rendered the follow-ups block.
      setScrollToFollowUps(true);
    }
  };

  const tabs = getWorkspaceTabs(
    applicant,
    url,
    {
      attention: (
        <ApplicantAttentionList
          next={next}
          archived={archived}
          canRestore={canRestore}
          onSelect={act}
        />
      ),
      scroll: scrollToFollowUps,
      onScrolled: clearScroll,
    },
    { owners, result: files },
    canReadDocuments,
    journeys.data?.meta.total,
  );

  return (
    <>
      <ModuleHeader
        breadcrumbItems={[
          { label: "Applicants", href: "/admin/applicants" },
          { label: displayName, href: `/admin/applicants/${applicant.id}` },
        ]}
        right={
          <Group gap="xs" wrap="nowrap">
            {/* Assignee (routing), then status. Both self-gate to plain facts
                for a reader. */}
            <ApplicantAssigneeControl applicant={applicant} />
            <ApplicantStatusSwitch applicant={applicant} fullWidth={false} />
          </Group>
        }
      />

      {/* ModalPaper is fixed-height with `overflow: hidden`; scroll vertically
          so a tall tab is fully reachable (the Overview sidebar sticks within
          this scroll container). */}
      <ModalPaper withBorder style={{ overflowY: "auto" }}>
        {applicant.status === "archived" ? (
          <ArchivedBanner applicant={applicant} />
        ) : null}
        <WorkspaceHeader
          applicant={applicant}
          nextAction={
            <NextActionButton next={next} archived={archived} onSelect={act} />
          }
        />
        <ProfileTabs
          tabs={tabs}
          value={url.tab}
          onChange={(tab) => url.set({ tab: tab as WorkspaceTab })}
        />
      </ModalPaper>
      <NewJourneyModal
        applicantId={applicant.id}
        opened={creatingJourney}
        onClose={() => setCreatingJourney(false)}
        onCreated={(journey) =>
          url.set({ tab: "journeys", journey: journey.id })
        }
      />
    </>
  );
}

function ApplicantDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const {
    data: applicant,
    isLoading,
    isError,
    error,
    refetch,
  } = useApplicantDetail(id);

  const notFound =
    isError && getApiError(error).code === "APPLICANTS_APPLICANT_NOT_FOUND";

  if (isLoading) {
    return (
      <ModalPaper withBorder>
        <Center h={300}>
          <Loader size="sm" aria-label="Loading the applicant" />
        </Center>
      </ModalPaper>
    );
  }

  if (notFound) {
    return (
      <ModalPaper withBorder>
        <Stack align="center" gap="xs" py="xl">
          <Text size="sm" c="dimmed">
            Applicant not found.
          </Text>
          <Button
            size="xs"
            variant="default"
            onClick={() => router.push("/admin/applicants")}
          >
            Back to applicants
          </Button>
        </Stack>
      </ModalPaper>
    );
  }

  if (isError || !applicant) {
    return (
      <ModalPaper withBorder>
        <Stack align="center" gap="xs" py="xl">
          <Text size="sm" c="dimmed">
            Couldn&apos;t load this applicant.
          </Text>
          <Button size="xs" variant="default" onClick={() => refetch()}>
            Try again
          </Button>
        </Stack>
      </ModalPaper>
    );
  }

  return <ApplicantWorkspace applicant={applicant} />;
}

export function ModuleApplicantDetail() {
  return (
    <RequireLeadAccess>
      <ApplicantDetailContent />
    </RequireLeadAccess>
  );
}
