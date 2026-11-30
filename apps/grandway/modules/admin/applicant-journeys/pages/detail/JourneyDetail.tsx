"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Center,
  Loader,
  ModalPaper,
  Stack,
  Text,
} from "@peppermint/ui";

import { RequireLeadAccess } from "@/components/RequireLeadAccess";
import { journeyWorkspaceHref } from "@/lib/applicantLinks";
import { getApiError } from "@/lib/authErrorMessages";

import { useJourneyDetail } from "../../applicantJourneys.hooks";

/**
 * A journey is worked in its applicant's workspace (Journeys tab), so this
 * route only forwards there with the journey selected. It stays a route so
 * every old link, bookmark and alert still lands on the right journey.
 */
function JourneyRedirect() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: journey, isError, error, refetch } = useJourneyDetail(id);
  const applicantId = journey?.applicant.id;

  useEffect(() => {
    if (applicantId) router.replace(journeyWorkspaceHref(applicantId, id));
  }, [applicantId, id, router]);

  if (isError) {
    const notFound = getApiError(error).code === "JOURNEYS_JOURNEY_NOT_FOUND";
    return (
      <ModalPaper withBorder>
        <Stack align="center" gap="xs" py="xl">
          <Text size="sm" c="dimmed">
            {notFound ? "Journey not found." : "Couldn't load this journey."}
          </Text>
          {notFound ? (
            <Button
              size="xs"
              variant="default"
              onClick={() => router.push("/admin/applicant-journeys")}
            >
              Back to journeys
            </Button>
          ) : (
            <Button size="xs" variant="default" onClick={() => refetch()}>
              Try again
            </Button>
          )}
        </Stack>
      </ModalPaper>
    );
  }

  return (
    <ModalPaper withBorder>
      <Center h={300}>
        <Loader size="sm" aria-label="Opening the journey" />
      </Center>
    </ModalPaper>
  );
}

export function ModuleJourneyDetail() {
  return (
    <RequireLeadAccess>
      <JourneyRedirect />
    </RequireLeadAccess>
  );
}
