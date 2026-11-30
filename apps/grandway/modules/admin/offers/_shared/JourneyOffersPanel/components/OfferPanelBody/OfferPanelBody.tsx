"use client";

import { useState } from "react";
import Link from "next/link";
import { Anchor, Button, Center, Group, Loader, Stack } from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { GavelIcon } from "@phosphor-icons/react/dist/csr/Gavel";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/csr/PaperPlaneTilt";
import { QueryErrorState } from "@/components/QueryErrorState";
import { FilesPanel } from "@/modules/admin/uploaded-files/_shared/FilesPanel";
import { useOfferDetail } from "../../../../offers.hooks";
import type { OfferDetail } from "../../../../offers.types";
import { IssueOfferModal } from "../../../../pages/detail/components/IssueOfferModal";
import { OfferConditionsPanel } from "../../../../pages/detail/components/OfferConditionsPanel";
import { OfferSummaryPanel } from "../../../../pages/detail/components/OfferSummaryPanel";
import { RecordDecisionModal } from "../../../../pages/detail/components/RecordDecisionModal";
import type { OfferPanelBodyProps } from "./OfferPanelBody.types";

type ActiveModal = "issue" | "decision" | null;

/**
 * An expanded offer inside a journey: the same two levers as the offer's own
 * page, under the same rules (`OfferDetail.tsx`) — `Issue offer` only on a
 * draft, `Record decision` only while not terminal, neither on a final offer —
 * then the summary, conditions and files. History and alerts stay on the
 * offer's page, one link away.
 */
export function OfferPanelBody({ offerId }: OfferPanelBodyProps) {
  const {
    data: offer,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useOfferDetail(offerId);

  if (isLoading) {
    return (
      <Center py="lg">
        <Loader size="sm" aria-label="Loading offer" />
      </Center>
    );
  }

  if (isError || !offer) {
    return (
      <QueryErrorState
        message="Couldn't load this offer."
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <Stack gap="lg">
      <OfferLevers offer={offer} />
      <OfferSummaryPanel offer={offer} />
      <OfferConditionsPanel offer={offer} />
      <FilesPanel scope={{ offer: offer.id }} />
      <Anchor size="xs" component={Link} href={`/admin/offers/${offer.id}`}>
        <Group gap={4} wrap="nowrap">
          Open the offer&apos;s page
          <ArrowSquareOutIcon size={13} aria-hidden />
        </Group>
      </Anchor>
    </Stack>
  );
}

function OfferLevers({ offer }: { offer: OfferDetail }) {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const closeModal = () => setActiveModal(null);
  const canIssue = offer.status === "draft";
  const canDecide = !offer.is_terminal;

  // The modals stay mounted even once no lever is left, so a just-recorded
  // decision's dialog can close on its own transition.
  return (
    <>
      {canIssue || canDecide ? (
        <Group gap="xs">
          {canIssue ? (
            <Button
              size="xs"
              leftSection={<PaperPlaneTiltIcon size={14} aria-hidden />}
              onClick={() => setActiveModal("issue")}
            >
              Issue offer
            </Button>
          ) : null}
          {canDecide ? (
            <Button
              size="xs"
              // Filled when it is the only lever left (an issued offer).
              variant={canIssue ? "default" : "filled"}
              leftSection={<GavelIcon size={14} aria-hidden />}
              onClick={() => setActiveModal("decision")}
            >
              Record decision
            </Button>
          ) : null}
        </Group>
      ) : null}

      <IssueOfferModal
        offer={offer}
        opened={activeModal === "issue"}
        onClose={closeModal}
      />
      <RecordDecisionModal
        offer={offer}
        opened={activeModal === "decision"}
        onClose={closeModal}
      />
    </>
  );
}
