"use client";

import { createContext, useContext } from "react";
import type { CvRenderContextValue } from "./StudentCv.types";

/**
 * One CV's look (layout, accent, font) and its measured overflow, shared by its
 * pages and columns. A context, not a wrapper element: the template's pages must
 * stay top-level elements so each prints as one sheet.
 */
export const CvRenderContext = createContext<CvRenderContextValue>({
  layout: "classic",
  accent: "#1F2937",
  fontFamily: "sans",
  columns: [],
  registerPage: () => () => undefined,
});

export function useCvRender(): CvRenderContextValue {
  return useContext(CvRenderContext);
}
