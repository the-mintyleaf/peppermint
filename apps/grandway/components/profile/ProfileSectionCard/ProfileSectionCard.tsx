"use client";

import { Card, Stack } from "@peppermint/ui";

import { ProfilePanelHeader } from "../ProfilePanelHeader";
import type { ProfileSectionCardProps } from "./ProfileSectionCard.types";

/**
 * One titled card of a profile page: a group of facts or a list that answers
 * one question ("how do I reach them?", "who is their family?"). The card is
 * the group boundary, so its body needs no further boxes; the header is the
 * same `ProfilePanelHeader` every panel uses, so a card and a full panel read
 * as the same kind of thing.
 *
 * `id` makes the card a scroll target; it takes focus without showing a ring,
 * so a keyboard or screen-reader user lands where the page scrolled to.
 */
export function ProfileSectionCard({
  id,
  children,
  ...header
}: ProfileSectionCardProps) {
  return (
    <Card
      withBorder
      radius="md"
      padding="md"
      component="section"
      id={id}
      tabIndex={id ? -1 : undefined}
      style={id ? { scrollMarginTop: 56, outline: "none" } : undefined}
    >
      <Stack gap="md">
        <ProfilePanelHeader {...header} />
        {children}
      </Stack>
    </Card>
  );
}
