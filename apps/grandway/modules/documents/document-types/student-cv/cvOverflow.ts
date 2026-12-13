"use client";

import { useEffect, useState } from "react";
import type { CvSectionKey } from "./cvBuilderContent";

/**
 * How the CV template tells the Customizations panel that a page is too full.
 * The template measures its own pages (print clips each sheet at 297mm) and
 * reports here; the panel listens. A window event keeps the template free of
 * editor state: it renders the same in the preview, in history and in print.
 */
const CV_OVERFLOW_EVENT = "grandway:cv-overflow";

export interface CvPageOverflow {
  /** 1-based page number. */
  page: number;
  /** How much of the page will not print, in millimetres (rounded). */
  overflowMm: number;
  /** The first section that crosses the cut, if one does. */
  section: CvSectionKey | null;
  /** Modern layout: it is the sidebar that is too full, not the main column. */
  sidebar: boolean;
}

export interface CvOverflowReport {
  documentId: string;
  /** Every page that overflows; empty when everything fits. */
  overflows: CvPageOverflow[];
}

/**
 * The last report per document, so a panel that mounts after the template has
 * measured (opening the panel, switching document) starts from it rather than
 * from "fits", since the template reports only when the result changes.
 */
const lastReports = new Map<string, CvPageOverflow[]>();

/** Called by the template after it measures (only when the result changed). */
export function reportCvOverflow(report: CvOverflowReport): void {
  lastReports.set(report.documentId, report.overflows);
  globalThis.dispatchEvent?.(
    new CustomEvent<CvOverflowReport>(CV_OVERFLOW_EVENT, { detail: report }),
  );
}

/** The panel's view of one document's overflow, kept up to date. */
export function useCvOverflow(documentId: string): CvPageOverflow[] {
  const [overflows, setOverflows] = useState<CvPageOverflow[]>(
    () => lastReports.get(documentId) ?? [],
  );
  const [shownFor, setShownFor] = useState(documentId);
  if (shownFor !== documentId) {
    setShownFor(documentId);
    setOverflows(lastReports.get(documentId) ?? []);
  }
  useEffect(() => {
    const handle = (event: Event) => {
      const { detail } = event as CustomEvent<CvOverflowReport>;
      if (detail.documentId === documentId) setOverflows(detail.overflows);
    };
    globalThis.addEventListener?.(CV_OVERFLOW_EVENT, handle);
    return () => globalThis.removeEventListener?.(CV_OVERFLOW_EVENT, handle);
  }, [documentId]);
  return overflows;
}
