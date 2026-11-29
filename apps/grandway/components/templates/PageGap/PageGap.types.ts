import type { PageGaps } from "@/modules/documents/utils/pageLayout";

export interface PageGapProps {
  /** `top` is the header gap, `bottom` the footer gap. */
  position: "top" | "bottom";
  /**
   * The gaps this document prints with when it stores none: `LETTERHEAD_PAGE_GAPS`
   * (the default) or `FULL_PAGE_GAPS`.
   */
  defaults?: PageGaps;
}
