"use client";

import { Anchor } from "@peppermint/ui";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";

import type { ManageLinkProps } from "./ManageLink.types";

/**
 * A quiet "Manage …" link in a picker's description, for pickers whose records
 * are too big to create inline (an applicant, a journey, a program). It opens
 * in a new tab so the half-filled form survives. Search-backed pickers find a
 * new record on the next search; a fixed-list picker must refetch on focus.
 */
export function ManageLink({ href, children }: ManageLinkProps) {
  return (
    <Anchor
      href={href}
      target="_blank"
      rel="noopener"
      size="xs"
      style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
    >
      {children}
      <ArrowSquareOutIcon size={12} aria-label="(opens in a new tab)" />
    </Anchor>
  );
}
