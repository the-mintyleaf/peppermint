"use client";

import { EmptyLayout } from "./layouts/EmptyLayout";
import { ClassicLayout } from "./layouts/ClassicLayout";
import { ModernLayout } from "./layouts/ModernLayout";
import { CvRenderContext } from "./StudentCv.context";
import { useOverflow } from "./StudentCv.hooks";
import type { TemplateStudentCVProps } from "./StudentCv.types";
import { isEmptyCv } from "./StudentCv.utils";

export type { TemplateStudentCVProps } from "./StudentCv.types";

/**
 * The CV builder's print template. It returns its pages as sibling elements (no
 * wrapper), because each top-level element prints as exactly one A4 sheet. A
 * section marked "start on a new page" is the only thing that starts a page;
 * a page that is too full is marked on screen and reported, never re-flowed.
 */
export function TemplateStudentCV({ data }: TemplateStudentCVProps) {
  const { content, photoUrl, documentId } = data;
  const { columns, registerPage } = useOverflow(documentId);
  const Layout = content.layout === "modern" ? ModernLayout : ClassicLayout;

  return (
    <CvRenderContext.Provider
      value={{
        layout: content.layout,
        accent: content.accent,
        fontFamily: content.font_family,
        columns,
        registerPage,
      }}
    >
      {isEmptyCv(content) ? (
        <EmptyLayout name={content.personal.full_name} />
      ) : (
        <Layout content={content} photoUrl={photoUrl} />
      )}
    </CvRenderContext.Provider>
  );
}
