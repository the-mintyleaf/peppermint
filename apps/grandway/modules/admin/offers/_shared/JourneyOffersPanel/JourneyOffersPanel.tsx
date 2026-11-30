"use client";

import {
  Accordion,
  Badge,
  Button,
  Center,
  Group,
  Loader,
  Stack,
  Text,
} from "@peppermint/ui";
import { SealCheckIcon } from "@phosphor-icons/react/dist/csr/SealCheck";
import { ProfilePanelHeader } from "@/components/profile";
import { QueryErrorState } from "@/components/QueryErrorState";
import { useJourneyOffers } from "../../offers.hooks";
import {
  OFFER_STATUS_COLORS,
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
} from "../../offers.labels";
import type { Offer } from "../../offers.types";
import { formatOfferDate } from "../../offers.utils";
import { OfferPanelBody } from "./components/OfferPanelBody";
import type { JourneyOffersPanelProps } from "./JourneyOffersPanel.types";

/**
 * A journey's offers, worked where the journey is: one row per offer, one open
 * at a time (the open id is the host's `?offer=` param, so a link or the
 * Record offer panel can land on a specific offer). The open row fetches the
 * full detail and carries the same levers as the offer's own page, so issuing
 * and deciding never leave the applicant.
 */
export function JourneyOffersPanel({
  journey,
  expandedOfferId,
  onExpandedChange,
  onRecordOffer,
}: JourneyOffersPanelProps) {
  const { data, isLoading, isError, isFetching, refetch } = useJourneyOffers(
    journey.id,
  );

  const offers: Offer[] = data?.data ?? [];

  // One look for Record offer everywhere it appears (the journey header has
  // the same); the empty state below carries it alone, so it hides here then.
  const recordButton =
    offers.length > 0 ? (
      <Button
        size="xs"
        variant="default"
        leftSection={<SealCheckIcon size={14} aria-hidden />}
        onClick={onRecordOffer}
      >
        Record offer
      </Button>
    ) : undefined;

  return (
    <Stack gap="md">
      <ProfilePanelHeader
        title="Offers"
        description="Admission decisions for this journey"
        count={data ? data.meta.total : undefined}
        action={recordButton}
      />
      <OffersBody
        offers={offers}
        isLoading={isLoading}
        isError={isError}
        isRetrying={isFetching}
        onRetry={() => void refetch()}
        expandedOfferId={expandedOfferId}
        onExpandedChange={onExpandedChange}
        onRecordOffer={onRecordOffer}
      />
    </Stack>
  );
}

function OffersBody({
  offers,
  isLoading,
  isError,
  isRetrying,
  onRetry,
  expandedOfferId,
  onExpandedChange,
  onRecordOffer,
}: {
  offers: Offer[];
  isLoading: boolean;
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  expandedOfferId: string | null;
  onExpandedChange: (id: string | null) => void;
  onRecordOffer: () => void;
}) {
  if (isLoading) {
    return (
      <Center py="lg">
        <Loader size="sm" aria-label="Loading offers" />
      </Center>
    );
  }

  if (isError) {
    return (
      <QueryErrorState
        message="Couldn't load this journey's offers."
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    );
  }

  if (offers.length === 0) {
    return (
      <Stack align="center" gap="xs" py="lg">
        <Text size="sm" c="dimmed">
          No offers recorded for this journey yet.
        </Text>
        <Button
          size="xs"
          variant="default"
          leftSection={<SealCheckIcon size={14} aria-hidden />}
          onClick={onRecordOffer}
        >
          Record offer
        </Button>
      </Stack>
    );
  }

  return (
    <Accordion
      variant="separated"
      chevronPosition="right"
      // Panels unmount when collapsed, so only the open offer's detail is fetched.
      keepMounted={false}
      value={expandedOfferId}
      onChange={onExpandedChange}
    >
      {offers.map((offer) => (
        <Accordion.Item key={offer.id} value={offer.id}>
          <Accordion.Control>
            <OfferControlRow offer={offer} />
          </Accordion.Control>
          <Accordion.Panel>
            <OfferPanelBody offerId={offer.id} />
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}

/** Enough to tell offers apart and see which one needs a hand, without opening it. */
function OfferControlRow({ offer }: { offer: Offer }) {
  const programLine = [offer.program_title, offer.intake_label]
    .filter(Boolean)
    .join(" · ");

  return (
    <Stack gap={4}>
      <Group gap="xs" wrap="wrap">
        <Text size="sm" fw={600}>
          {offer.institution_name || "Institution not recorded"}
        </Text>
        <Badge
          size="xs"
          variant="light"
          color={OFFER_STATUS_COLORS[offer.status]}
        >
          {OFFER_STATUS_LABELS[offer.status]}
        </Badge>
        {offer.has_open_conditions ? (
          <Badge size="xs" variant="outline" color="orange">
            Open conditions
          </Badge>
        ) : null}
      </Group>
      {programLine ? (
        <Text size="xs" c="dimmed">
          {programLine}
        </Text>
      ) : null}
      <Group gap="xs" wrap="wrap">
        <Text size="xs" c="dimmed">
          {OFFER_TYPE_LABELS[offer.offer_type]}
        </Text>
        {offer.response_deadline ? (
          <>
            <Text size="xs" c="dimmed">
              · Reply by {formatOfferDate(offer.response_deadline)}
            </Text>
            {offer.is_response_overdue ? (
              <Badge size="xs" variant="filled" color="red">
                Overdue
              </Badge>
            ) : null}
          </>
        ) : null}
      </Group>
    </Stack>
  );
}
