"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Center, Loader, Stack, Text } from "@peppermint/ui";
import { AirplaneTakeoffIcon } from "@phosphor-icons/react/dist/csr/AirplaneTakeoff";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";

import { QueryErrorState } from "@/components/QueryErrorState";
import { applicantWorkspaceHref } from "@/lib/applicantLinks";
import { getApiError } from "@/lib/authErrorMessages";
import {
  useJourneyDetail,
  useJourneyList,
} from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import {
  TERMINAL_JOURNEY_STAGES,
  applicantJourneysListParams,
} from "@/modules/admin/applicant-journeys/applicantJourneys.params";
import type { ApplicantJourney } from "@/modules/admin/applicant-journeys/applicantJourneys.types";
import { applicantWorklistListParams } from "@/modules/admin/checklists/checklists.params";
import { useChecklistsList } from "@/modules/admin/checklists/checklists.hooks";
import { JourneyOffersPanel } from "@/modules/admin/offers/_shared/JourneyOffersPanel";
import { RecordOfferDrawer } from "@/modules/admin/offers/_shared/RecordOfferDrawer";
import { useApplicantOffers } from "@/modules/admin/offers/offers.hooks";

import { EditJourneyModal, NewJourneyModal } from "./components/JourneyModals";
import { JourneyPane } from "./components/JourneyPane";
import { JourneyRail } from "./components/JourneyRail";
import classes from "./JourneysTab.module.css";
import type { JourneysTabProps } from "./JourneysTab.types";

/** The most recently updated open journey, else the newest. */
function defaultJourney(journeys: ApplicantJourney[]): string | null {
  const open = journeys
    .filter((j) => !TERMINAL_JOURNEY_STAGES.has(j.stage))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return open[0]?.id ?? journeys[0]?.id ?? null;
}

/**
 * The journey spine: the applicant's journeys in a rail, the picked one beside
 * it with its stage, checklist, offers, files and history. The pick lives in
 * the URL (`?journey=`), so a link or a reload opens the same journey.
 *
 * A `?journey=` outside the loaded page is fetched by id; one belonging to
 * another applicant sends the operator to that applicant's workspace; one
 * that doesn't exist is said plainly above the default pick.
 */
export function JourneysTab({
  applicant,
  journeyId,
  section,
  offerId,
  onChange,
}: JourneysTabProps) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const paneRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recordingFor, setRecordingFor] = useState<ApplicantJourney | null>(
    null,
  );

  const list = useJourneyList(applicantJourneysListParams(applicant.id));
  const worklists = useChecklistsList(
    applicantWorklistListParams(applicant.id),
  );
  const journeys = useMemo(() => list.data?.data ?? [], [list.data?.data]);
  const truncated = (list.data?.meta.total ?? 0) > journeys.length;
  const offers = useApplicantOffers(applicant.id);
  const offerRows = useMemo(() => offers.data?.data ?? [], [offers.data?.data]);
  const awaitingReply = useMemo(
    () =>
      new Set(
        offerRows.filter((o) => o.status === "issued").map((o) => o.journey),
      ),
    [offerRows],
  );
  const activeWorklists = useMemo(
    () => (worklists.data?.data ?? []).filter((w) => w.status === "active"),
    [worklists.data?.data],
  );

  const inList = journeyId ? journeys.some((j) => j.id === journeyId) : false;
  // Only a requested journey missing from the loaded page is looked up.
  const lookup = useJourneyDetail(
    journeyId && list.isSuccess && !inList ? journeyId : null,
  );
  const foreignApplicant =
    lookup.data && lookup.data.applicant.id !== applicant.id
      ? lookup.data.applicant.id
      : null;

  useEffect(() => {
    if (!foreignApplicant || !journeyId) return;
    router.replace(
      applicantWorkspaceHref(foreignApplicant, {
        tab: "journeys",
        journey: journeyId,
        section,
        offer: offerId ?? undefined,
      }),
    );
  }, [foreignApplicant, journeyId, section, offerId, router]);

  // A requested journey still being looked up (or on its way to its own
  // applicant) shows the loader, not a flash of the default pick.
  if (list.isLoading || lookup.isLoading || foreignApplicant) {
    return (
      <Center py="xl">
        <Loader size="sm" aria-label="Loading journeys" />
      </Center>
    );
  }
  if (list.isError) {
    return (
      <QueryErrorState
        message="Couldn't load journeys."
        onRetry={() => list.refetch()}
        isRetrying={list.isRefetching}
      />
    );
  }

  const requestedFound =
    inList || (lookup.data?.applicant.id === applicant.id && !!lookup.data);
  // Only a real "no such journey" says so; any other failure offers a retry.
  const lookupNotFound =
    lookup.isError &&
    getApiError(lookup.error).code === "JOURNEYS_JOURNEY_NOT_FOUND";
  const missing = Boolean(journeyId) && !requestedFound && lookupNotFound;
  if (journeyId && !requestedFound && lookup.isError && !lookupNotFound) {
    return (
      <QueryErrorState
        message="Couldn't open that journey."
        onRetry={() => lookup.refetch()}
        isRetrying={lookup.isRefetching}
      />
    );
  }
  const selectedId =
    journeyId && requestedFound ? journeyId : defaultJourney(journeys);

  const missingNotice = missing ? (
    <Alert color="yellow" variant="light" p="xs">
      <Text size="xs">
        That journey isn&apos;t on this applicant&apos;s file.
      </Text>
    </Alert>
  ) : null;

  const modals = (
    <>
      <NewJourneyModal
        applicantId={applicant.id}
        opened={creating}
        onClose={() => setCreating(false)}
        onCreated={(journey) => onChange({ journey: journey.id })}
      />
      <EditJourneyModal
        journeyId={editingId}
        onClose={() => setEditingId(null)}
      />
      {recordingFor ? (
        <RecordOfferDrawer
          journey={recordingFor}
          opened
          onClose={() => setRecordingFor(null)}
          // The new draft opens in place, with Issue offer under the cursor.
          onCreated={(offer) => onChange({ offer: offer.id })}
        />
      ) : null}
    </>
  );

  if (journeys.length === 0 && !requestedFound) {
    return (
      <Stack align="center" gap="sm" py="xl" ta="center">
        {missingNotice}
        <AirplaneTakeoffIcon size={32} aria-hidden />
        <Text fw={600}>No journey started yet</Text>
        <Text size="sm" c="dimmed" maw={420}>
          A journey is one study plan — where they&apos;re going, and the
          checklist of steps to get there.
        </Text>
        <Button
          leftSection={<PlusIcon size={16} aria-hidden />}
          onClick={() => setCreating(true)}
        >
          Start a journey
        </Button>
        {modals}
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      {missingNotice}
      <div className={classes.grid}>
        <div className={classes.rail}>
          <JourneyRail
            applicantId={applicant.id}
            journeys={journeys}
            checklists={activeWorklists}
            awaitingReply={awaitingReply}
            selectedId={selectedId}
            truncated={truncated}
            onSelect={(id) => {
              onChange({ journey: id });
              // Stacked (narrow) or scrolled away, the pane may be out of view.
              requestAnimationFrame(() =>
                paneRef.current?.scrollIntoView({ block: "nearest" }),
              );
            }}
            onCreate={() => setCreating(true)}
          />
        </div>
        <div className={classes.divider} aria-hidden />
        <div className={classes.pane} ref={paneRef}>
          {selectedId ? (
            <JourneyPane
              key={selectedId}
              journeyId={selectedId}
              checklist={activeWorklists.find((w) => w.journey === selectedId)}
              section={section}
              onSectionChange={(next) => onChange({ section: next })}
              onEdit={setEditingId}
              offerCount={
                offers.isSuccess
                  ? offerRows.filter((o) => o.journey === selectedId).length
                  : undefined
              }
              onRecordOffer={setRecordingFor}
              renderOffers={(journey) => (
                <JourneyOffersPanel
                  journey={journey}
                  expandedOfferId={offerId}
                  onExpandedChange={(id) =>
                    onChange({ offer: id ?? undefined })
                  }
                  onRecordOffer={() => setRecordingFor(journey)}
                />
              )}
            />
          ) : null}
        </div>
      </div>
      {modals}
    </Stack>
  );
}
