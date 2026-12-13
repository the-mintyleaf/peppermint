"use client";

import type { ComponentType } from "react";

import {
  CV_SECTION_LABELS,
  type CvBuilderContent,
  type CvSectionKey,
} from "@/modules/documents/document-types/student-cv/cvBuilderContent";

import classes from "../StudentCv.module.css";
import type {
  CvSectionProps,
  SectionBlockProps,
  SectionListProps,
} from "../StudentCv.types";
import {
  CustomSection,
  EducationSection,
  ExperienceSection,
  TrainingSection,
} from "./sections/EntrySections";
import {
  LanguagesSection,
  ReferencesSection,
  SkillsSection,
  SummarySection,
} from "./sections/ListSections";

const SECTION_COMPONENTS: Record<
  CvSectionKey,
  ComponentType<CvSectionProps>
> = {
  summary: SummarySection,
  education: EducationSection,
  experience: ExperienceSection,
  skills: SkillsSection,
  languages: LanguagesSection,
  training: TrainingSection,
  references: ReferencesSection,
  custom: CustomSection,
};

function sectionHeading(content: CvBuilderContent, key: CvSectionKey): string {
  if (key !== "custom") return CV_SECTION_LABELS[key];
  return content.custom.title.trim() || "Additional information";
}

/** A section: its heading and its body. `data-cv-section` is what overflow names. */
export function SectionBlock({
  sectionKey,
  content,
  compact,
}: SectionBlockProps) {
  const Body = SECTION_COMPONENTS[sectionKey];
  return (
    <section data-cv-section={sectionKey}>
      <h2 className={classes.sectionHeading}>
        {sectionHeading(content, sectionKey)}
      </h2>
      <Body content={content} compact={compact} />
    </section>
  );
}

export function SectionList({ keys, content, compact }: SectionListProps) {
  return keys.map((key) => (
    <SectionBlock
      key={key}
      sectionKey={key}
      content={content}
      compact={compact}
    />
  ));
}
