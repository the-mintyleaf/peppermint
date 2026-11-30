"use client";

import { TemplateStudentCV } from "@/components/templates/student-cv";

import {
  ContextEditor,
  type TemplateContentShape,
} from "../../components/TemplateRenderProvider";
import type { DocumentTemplateProps } from "../../documents.types";
import {
  isCvBuilderContent,
  normalizeCvBuilderContent,
} from "./cvBuilderContent";

/**
 * The CV builder's adapter: stored content (either era) → a complete v2 body
 * for the template. A built CV prints only what it stores; one never built shows
 * the applicant's name and contact from the summary, as before. The photo is
 * a stored override, else the applicant's photograph. Page gaps reach
 * `PageGap` through the template context.
 */
export function CvTemplate(props: DocumentTemplateProps) {
  const raw = (props.historicalSnapshot?.content ??
    props.document.content) as TemplateContentShape;
  const content = normalizeCvBuilderContent(raw);
  const student = props.studentFullData;
  // A built CV prints exactly what it stores (an operator may leave the phone
  // out on purpose); only a CV never built borrows the applicant's details.
  const personal = isCvBuilderContent(raw)
    ? content.personal
    : {
        ...content.personal,
        full_name: student?.fullName ?? "",
        email: student?.email ?? "",
        phone: student?.phone ?? "",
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
