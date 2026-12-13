/**
 * Page layout of a printed document: the header gap (the room a pre-printed
 * letterhead takes at the top), the footer gap at the bottom, and, on LOR/MOI
 * letters, whether the header line and the letter-no./date row print.
 *
 * Stored in `content.headerProps` and saved with the document, so a reload, another
 * machine and "Print all" all print what the preview shows. The key names `height`
 * and `paddingBottom` are the bank templates' own, kept so those templates read them
 * unchanged.
 *
 * Pure: the Customizations panels write through `withPageLayoutChange`, and the
 * templates read through `readPageLayout`, so both use the same defaults.
 */

/** What `content.headerProps` may hold. Older documents may carry other keys too. */
export interface StoredHeaderProps {
  /** Header gap, in inches. */
  height?: number;
  /** Footer gap, in inches. */
  paddingBottom?: number;
  /** LOR/MOI: print the rule under the header. */
  showHeaderLine?: boolean;
  /** LOR/MOI: print the letter no., ref. no. and date row. */
  showHeaderRow?: boolean;
  /** Legacy and inverted (`true` hid the header line). Read, never written. */
  enableLine?: boolean;
  /** Legacy and inverted (`true` hid the letter-no./date row). Read, never written. */
  enable?: boolean;
  [key: string]: unknown;
}

/** A document's gaps, in inches. */
export interface PageGaps {
  top: number;
  bottom: number;
}

/** Bank documents: the 1in / 0.5in they always printed with. */
export const BANK_PAGE_GAPS: PageGaps = { top: 1, bottom: 0.5 };
/** Woda, LOR and MOI letters: a 1in letterhead gap and, as before, no footer gap. */
export const LETTER_PAGE_GAPS: PageGaps = { top: 1, bottom: 0 };
/** Documents that fill the sheet (certificate, CVs): no gap unless one is set. */
export const FULL_PAGE_GAPS: PageGaps = { top: 0, bottom: 0 };

export const PAGE_GAP_MAX_INCHES = 4;
export const PAGE_GAP_STEP_INCHES = 0.05;

/**
 * Set on `<body>` while a gap control is being adjusted, so every gap on the page
 * shows its guide band (`PageGap.module.css`).
 */
export const PAGE_GAP_ACTIVE_ATTR = "data-page-gap-active";

/** The `headerProps` keys a layout panel writes. */
export const PAGE_LAYOUT_KEYS = [
  "height",
  "paddingBottom",
  "showHeaderLine",
  "showHeaderRow",
] as const;

export type PageLayoutChange = Partial<
  Pick<StoredHeaderProps, (typeof PAGE_LAYOUT_KEYS)[number]>
>;

function inches(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function headerPropsOf(content: unknown): StoredHeaderProps {
  const value = (content as { headerProps?: unknown } | null | undefined)
    ?.headerProps;
  return value && typeof value === "object" ? (value as StoredHeaderProps) : {};
}

/** The gaps a document prints with: what is stored, else its family's defaults. */
export function readPageLayout(
  headerProps: StoredHeaderProps | null | undefined,
  defaults: PageGaps,
): PageGaps {
  return {
    top: inches(headerProps?.height, defaults.top),
    bottom: inches(headerProps?.paddingBottom, defaults.bottom),
  };
}

/** The gaps stored on a document's content, else `defaults`. */
export function readContentPageLayout(
  content: unknown,
  defaults: PageGaps,
): PageGaps {
  return readPageLayout(headerPropsOf(content), defaults);
}

/** LOR/MOI header line. Shown unless turned off (or hidden by the legacy flag). */
export function isHeaderLineShown(
  headerProps: StoredHeaderProps | null | undefined,
): boolean {
  if (typeof headerProps?.showHeaderLine === "boolean") {
    return headerProps.showHeaderLine;
  }
  return headerProps?.enableLine !== true;
}

/** LOR/MOI letter-no./date row. Shown unless turned off (or the legacy flag). */
export function isHeaderRowShown(
  headerProps: StoredHeaderProps | null | undefined,
): boolean {
  if (typeof headerProps?.showHeaderRow === "boolean") {
    return headerProps.showHeaderRow;
  }
  return headerProps?.enable !== true;
}

/** `content` with `change` written into its `headerProps`; nothing else touched. */
export function withPageLayoutChange<T>(
  content: T,
  change: PageLayoutChange,
): T {
  return {
    ...content,
    headerProps: { ...headerPropsOf(content), ...change },
  };
}

/**
 * `current` with the layout keys put back as they were in `saved` (a key `saved`
 * did not have is removed again). Everything else stays as `current` has it, so
 * undoing a refused save never undoes a change the layout panel did not make.
 */
export function restorePageLayout<T>(current: T, saved: T): T {
  const savedProps = headerPropsOf(saved);
  const next: Record<string, unknown> = { ...headerPropsOf(current) };
  for (const key of PAGE_LAYOUT_KEYS) {
    if (key in savedProps) next[key] = savedProps[key];
    else delete next[key];
  }
  return { ...current, headerProps: next };
}
