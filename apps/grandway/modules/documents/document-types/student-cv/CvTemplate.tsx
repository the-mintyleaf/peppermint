"use client";

import { TemplateStudentCV } from "@/components/templates/student-cv";

import {
  ContextEditor,
  type TemplateContentShape,
} from "../../components/TemplateRenderProvider";
import type { DocumentTemplateProps } from "../../documents.types";
import { normalizeCvBuilderContent } from "./cvBuilderContent";

/**
 * The CV builder's adapter: stored content (either era) → a complete v2 body
 * for the template. What the CV stores wins; a CV that was never built shows
 * the applicant's name and contact from the summary, as before. The photo is
 * a stored override, else the applicant's photograph. Page gaps reach
 * `PageGap` through the template context.
 */
export function CvTemplate(props: DocumentTemplateProps) {
  const raw = (props.historicalSnapshot?.content ??
    props.document.content) as TemplateContentShape;
  const content = normalizeCvBuilderContent(raw);
  const student = props.studentFullData;
  const personal = {
    ...content.personal,
    full_name: content.personal.full_name || student?.fullName || "",
    email: content.personal.email || student?.email || "",
    phone: content.personal.phone || student?.phone || "",
  };
  const stored = typeof raw.image === "string" ? raw.image : "";

  return (
    <ContextEditor.Provider state={{ headerProps: raw.headerProps }}>
      <TemplateStudentCV
        data={{
          content: { ...content, personal },
          photoUrl: stored || student?.photoUrl || "",
          documentId: props.document.id,
        }}
      />
    </ContextEditor.Provider>
  );
}
