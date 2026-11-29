"use client";

import { Stack } from "@peppermint/ui";
import { PageLayoutControls } from "../../components/PageLayoutControls";
import type { DocumentConfigBarProps } from "../../documents.types";
import { LETTERHEAD_PAGE_GAPS } from "../../utils/pageLayout";

/**
 * Every bank document's Customizations panel: the header and footer gaps,
 * saved with the document. A statement's rows per page follow the header gap.
 */
export function BankConfigBar(props: DocumentConfigBarProps) {
  return (
    <Stack p="xs">
      <PageLayoutControls {...props} defaults={LETTERHEAD_PAGE_GAPS} />
    </Stack>
  );
}
