"use client";

import classes from "../../StudentCv.module.css";
import type { CvSectionProps } from "../../StudentCv.types";
import {
  formatExperienceDates,
  formatYears,
  joinParts,
  splitLines,
} from "../../StudentCv.utils";
import { Entry } from "../Entry";

export function EducationSection({ content }: CvSectionProps) {
  return (
    <div className={classes.entries}>
      {content.educations.map((education, i) => (
        <Entry
          key={i}
          title={education.qualification}
          date={formatYears(education.start_year, education.end_year)}
          subtitle={joinParts([education.institution, education.country])}
        >
          {education.result.trim() ? (
            <p className={classes.entryBody}>{education.result.trim()}</p>
          ) : null}
        </Entry>
      ))}
    </div>
  );
}

export function ExperienceSection({ content }: CvSectionProps) {
  return (
    <div className={`${classes.entries} ${classes.timeline}`}>
      {content.experiences.map((experience, i) => {
        const bullets = splitLines(experience.responsibilities);
        return (
          <Entry
            key={i}
            title={experience.job_title}
            date={formatExperienceDates(experience)}
            subtitle={joinParts([experience.employer, experience.location])}
          >
            {bullets.length > 0 ? (
              <ul className={classes.bullets}>
                {bullets.map((bullet, j) => (
                  <li key={j}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </Entry>
        );
      })}
    </div>
  );
}

export function TrainingSection({ content }: CvSectionProps) {
  return (
    <div className={classes.entries}>
      {content.trainings.map((training, i) => (
        <Entry
          key={i}
          title={training.title}
          date={training.year === null ? "" : String(training.year)}
          subtitle={training.provider.trim()}
        />
      ))}
    </div>
  );
}

export function CustomSection({ content }: CvSectionProps) {
  return (
    <div className={classes.entries}>
      {content.custom.entries.map((entry, i) => (
        <Entry
          key={i}
          title={entry.heading}
          date={entry.year === null ? "" : String(entry.year)}
        >
          {entry.detail.trim() ? (
            <p className={`${classes.entryBody} ${classes.prose}`}>
              {entry.detail.trim()}
            </p>
          ) : null}
        </Entry>
      ))}
    </div>
  );
}
