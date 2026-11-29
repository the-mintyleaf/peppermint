"use client";

import { useContext } from "react";
import { Box, Text } from "@peppermint/ui";
import { ContextEditor } from "@/components/layout/editor/editor.context";
import {
  LETTERHEAD_PAGE_GAPS,
  readPageLayout,
} from "@/modules/documents/utils/pageLayout";
import type { PageGapProps } from "./PageGap.types";
import classes from "./PageGap.module.css";

/**
 * The header or footer gap of a printed page: blank space the size the document's
 * Customizations panel sets. While a gap is being adjusted it shows as a green band
 * with its size; it never prints as anything but space.
 */
export function PageGap({
  position,
  defaults = LETTERHEAD_PAGE_GAPS,
}: PageGapProps) {
  const { state } = useContext(ContextEditor.Context);
  const gaps = readPageLayout(state?.storedHeaderProps, defaults);
  const height = position === "top" ? gaps.top : gaps.bottom;

  return (
    <Box
      h={`${height}in`}
      className={classes.root}
      data-page-gap={position}
      aria-hidden
    >
      <Text className={classes.label}>{height.toFixed(2)}in</Text>
    </Box>
  );
}
