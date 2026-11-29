import type { PageGaps } from "@/modules/documents/utils/pageLayout";

export interface PageGapProps {
  /** `top` is the header gap, `bottom` the footer gap. */
  position: "top" | "bottom";
  /**
   * The gaps this document's family prints with when it stores none:
   * `BANK_PAGE_GAPS`, `LETTER_PAGE_GAPS` or `FULL_PAGE_GAPS`.
   */
  defaults: PageGaps;
}
