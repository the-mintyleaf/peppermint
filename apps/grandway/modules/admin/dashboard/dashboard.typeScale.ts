// One type scale for the whole dashboard, so a figure is the same size wherever
// it appears. Four roles; anything that fits none of them should not exist.

/** The page-level anchor: the welcome line. Nothing else is this size. */
export const TYPE_GREETING = { fz: 28, fw: 600, lh: 1.15 } as const;

/** A card's title. */
export const TYPE_CARD_TITLE = { fz: 16, fw: 500, lh: 1.3 } as const;

/** The one figure a card exists to show. */
export const TYPE_FIGURE_LG = { fz: 34, fw: 600, lh: 1.05 } as const;

/** A supporting figure inside a card. */
export const TYPE_FIGURE_SM = { fz: 20, fw: 600, lh: 1.1 } as const;

/** Tightening that reads as deliberate at display sizes. */
export const DISPLAY_TRACKING = { letterSpacing: "-0.02em" } as const;
