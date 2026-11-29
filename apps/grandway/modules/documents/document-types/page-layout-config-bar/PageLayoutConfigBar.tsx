"use client";

import { Stack } from "@peppermint/ui";
import { PageLayoutControls } from "../../components/PageLayoutControls";
import type { DocumentConfigBarProps } from "../../documents.types";
import { FULL_PAGE_GAPS, LETTERHEAD_PAGE_GAPS } from "../../utils/pageLayout";

/**
 * The LOR and MOI letters' Customizations panel: header and footer gaps, and
 * whether the header line and the letter-no./date row print.
 */
export function LetterConfigBar(props: DocumentConfigBarProps) {
  return (
    <Stack p="xs">
      <PageLayoutControls
        {...props}
        defaults={LETTERHEAD_PAGE_GAPS}
        headerSwitches
      />
    </Stack>
  );
}

/**
 * The panel of a document with nothing to customize but its page gaps (the
 * Standard, Extended and plain CVs). They fill the sheet, so no gap by default.
 */
export function PageLayoutConfigBar(props: DocumentConfigBarProps) {
  return (
    <Stack p="xs">
      <PageLayoutControls {...props} defaults={FULL_PAGE_GAPS} />
    </Stack>
  );
}
