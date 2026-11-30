"use client";

import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type RefCallback,
} from "react";

import { ContextEditor } from "@/components/layout/editor/editor.context";
import { reportCvOverflow } from "@/modules/documents/document-types/student-cv/cvOverflow";
import {
  FULL_PAGE_GAPS,
  readPageLayout,
  type PageGaps,
} from "@/modules/documents/utils/pageLayout";

import type { ColumnOverflow } from "./StudentCv.types";
import { measureSheets, toPageOverflows } from "./StudentCv.utils";

/** The header and footer gaps this CV prints with: the same ones `PageGap` draws. */
export function usePageGaps(): PageGaps {
  const { state } = useContext(ContextEditor.Context);
  return readPageLayout(state?.storedHeaderProps, FULL_PAGE_GAPS);
}

/**
 * Measures every page of one CV against its usable height and reports the result.
 *
 * Each sheet registers itself through `registerPage`. A `ResizeObserver` watches
 * every column's usable box and its content, so a re-flow (typing, a font or
 * photo loading, a gap being dragged) re-measures. The observer is rebuilt after
 * every render, which also re-measures a change that moves content without
 * resizing it (reordering two sections of the same height). Effects never run on
 * the server, so nothing is measured there.
 *
 * `reportCvOverflow` is called only when the reported result changes, and with
 * `[]` once everything fits.
 */
export function useOverflow(documentId: string) {
  const sheets = useRef(new Map<number, HTMLElement>());
  const reported = useRef<string | null>(null);
  const [columns, setColumns] = useState<ColumnOverflow[]>([]);

  const registerPage = useCallback(
    (page: number): RefCallback<HTMLDivElement> =>
      (element) => {
        if (element) sheets.current.set(page, element);
        else sheets.current.delete(page);
      },
    [],
  );

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const next = measureSheets(sheets.current);
      setColumns((previous) =>
        JSON.stringify(previous) === JSON.stringify(next) ? previous : next,
      );
      const overflows = toPageOverflows(next);
      const signature = `${documentId}:${JSON.stringify(overflows)}`;
      if (signature === reported.current) return;
      reported.current = signature;
      reportCvOverflow({ documentId, overflows });
    };
    const observer = new ResizeObserver(measure);
    for (const sheet of sheets.current.values()) {
      sheet
        .querySelectorAll("[data-cv-frame], [data-cv-flow]")
        .forEach((element) => observer.observe(element));
    }
    return () => observer.disconnect();
  });

  return { columns, registerPage };
}
