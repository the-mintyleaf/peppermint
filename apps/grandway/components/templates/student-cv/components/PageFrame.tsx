"use client";

import { Box, Paper } from "@peppermint/ui";

import { PageGap } from "@/components/templates/PageGap";
import { FULL_PAGE_GAPS } from "@/modules/documents/utils/pageLayout";

import { useCvRender } from "../StudentCv.context";
import { usePageGaps } from "../StudentCv.hooks";
import classes from "../StudentCv.module.css";
import type {
  ColumnProps,
  OverflowBadgeProps,
  PageFrameProps,
} from "../StudentCv.types";
import { CV_FONT_STACKS, pageOverflow } from "../StudentCv.utils";

/** Screen only: says that this page is too full and how much is lost. */
function OverflowBadge({ page }: OverflowBadgeProps) {
  const { columns } = useCvRender();
  const overflow = pageOverflow(columns, page);
  if (!overflow) return null;
  const subject = overflow.sidebar
    ? `The sidebar on page ${page}`
    : `Page ${page}`;
  return (
    <p className={classes.badge} role="status">
      {subject} is too full. The last {overflow.overflowMm} mm will not print.
    </p>
  );
}

/**
 * One A4 sheet: the header gap, the body (whatever columns the layout puts in
 * it) and the footer gap. The body is exactly what the gaps leave of the sheet,
 * so the footer gap always sits at the bottom and a column's usable height is
 * the body minus that column's own margins.
 */
export function PageFrame({ page, children }: PageFrameProps) {
  const { layout, accent, fontFamily, registerPage } = useCvRender();
  const gaps = usePageGaps();
  return (
    <Paper
      ref={registerPage(page)}
      data-print-page
      data-layout={layout}
      radius={0}
      bg="white"
      c="#1A1A1A"
      className={classes.page}
      __vars={{
        "--cv-accent": accent,
        "--cv-font": CV_FONT_STACKS[fontFamily],
      }}
    >
      <PageGap position="top" defaults={FULL_PAGE_GAPS} />
      <Box
        className={classes.body}
        style={{ height: `calc(297mm - ${gaps.top}in - ${gaps.bottom}in)` }}
      >
        {children}
      </Box>
      <PageGap position="bottom" defaults={FULL_PAGE_GAPS} />
      <OverflowBadge page={page} />
    </Paper>
  );
}

/**
 * A column of a page. `frame` is its usable box and `flow` its content, at its
 * natural height: the overflow hook compares the two. Past the cut the content
 * still shows on screen, hatched, so it is clear what is lost; print clips it.
 */
export function Column({ page, variant, children }: ColumnProps) {
  const { columns } = useCvRender();
  const sidebar = variant === "sidebar";
  const overflowing = columns.some(
    (column) => column.page === page && column.sidebar === sidebar,
  );
  return (
    <div className={classes.column} data-variant={variant}>
      <div className={classes.frame} data-cv-frame data-cv-sidebar={sidebar}>
        <div className={classes.flow} data-cv-flow>
          {children}
        </div>
        {overflowing ? <div className={classes.cut} aria-hidden /> : null}
      </div>
    </div>
  );
}
