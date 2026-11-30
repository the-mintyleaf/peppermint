"use client";

import {
  CV_LANGUAGE_LEVEL_LABELS,
  type CvLanguage,
} from "@/modules/documents/document-types/student-cv/cvBuilderContent";

import classes from "../../StudentCv.module.css";
import type { CvSectionProps } from "../../StudentCv.types";
import { joinParts } from "../../StudentCv.utils";
import { LanguageTests } from "./LanguageTests";

export function SummarySection({ content }: CvSectionProps) {
  return <p className={classes.prose}>{content.summary.trim()}</p>;
}

/** A " · " separated line; stacked, one per line, in the Modern sidebar. */
export function SkillsSection({ content, compact }: CvSectionProps) {
  const skills = content.skills.map((skill) => skill.trim()).filter(Boolean);
  if (!compact) return <p>{joinParts(skills)}</p>;
  return (
    <ul className={classes.stack}>
      {skills.map((skill, i) => (
        <li key={i}>{skill}</li>
      ))}
    </ul>
  );
}

/** "Nepali — Native", or just the language while no level is chosen. */
function languageLine({ language, level }: CvLanguage): string {
  return joinParts(
    [language, level ? CV_LANGUAGE_LEVEL_LABELS[level] : ""],
    " — ",
  );
}

export function LanguagesSection({ content, compact }: CvSectionProps) {
  const lines = content.languages.map(languageLine).filter(Boolean);
  return (
    <div className={classes.languagesBlock}>
      {lines.length > 0 ? (
        <ul className={classes.stack}>
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : null}
      <LanguageTests tests={content.language_tests} compact={compact} />
    </div>
  );
}

/** Two columns of referees, or the one line that replaces them. */
export function ReferencesSection({ content }: CvSectionProps) {
  if (content.references_on_request) return <p>Available on request</p>;
  return (
    <div className={classes.references}>
      {content.references.map((reference, i) => (
        <div key={i}>
          <p className={classes.referenceName}>{reference.name}</p>
          <p>{joinParts([reference.position, reference.organisation], ", ")}</p>
          <p className={classes.meta}>
            {joinParts([reference.email, reference.phone])}
          </p>
        </div>
      ))}
    </div>
  );
}
