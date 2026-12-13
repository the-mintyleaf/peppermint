"use client";

import classes from "../StudentCv.module.css";
import type {
  ClassicHeaderProps,
  CvNameProps,
  CvPhotoProps,
  PersonalProps,
  RunningHeaderProps,
} from "../StudentCv.types";
import {
  contactParts,
  identityDetails,
  joinParts,
  personalDetails,
} from "../StudentCv.utils";

/** The name, or a screen-only placeholder while there is none. */
export function CvName({ name }: CvNameProps) {
  if (name.trim() === "") {
    return (
      <p
        className={`${classes.name} ${classes.namePlaceholder} ${classes.screenOnly}`}
      >
        Full name
      </p>
    );
  }
  return <h1 className={classes.name}>{name.trim()}</h1>;
}

/** The applicant's photograph, when there is one. */
export function CvPhoto({ photoUrl, shape }: CvPhotoProps) {
  if (!photoUrl) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the photo is a dynamic, externally hosted URL (an uploaded file), which next/image cannot be configured for
    <img
      src={photoUrl}
      alt="Applicant photograph"
      className={classes.photo}
      data-shape={shape}
    />
  );
}

/** Classic: the name and contact line, with the photo at the top right. */
export function ClassicHeader({ personal, photoUrl }: ClassicHeaderProps) {
  const contact = joinParts(contactParts(personal));
  const identity = joinParts(
    identityDetails(personal).map(({ label, value }) => `${label}: ${value}`),
  );
  return (
    <header className={classes.classicHeader}>
      <div className={classes.headerText}>
        <CvName name={personal.full_name} />
        {contact ? <p className={classes.contactLine}>{contact}</p> : null}
        {identity ? <p className={classes.contactLine}>{identity}</p> : null}
      </div>
      <CvPhoto photoUrl={photoUrl} shape="rect" />
    </header>
  );
}

/** Modern sidebar: every filled personal detail, labelled and stacked. */
export function SidebarPersonal({ personal }: PersonalProps) {
  const details = personalDetails(personal);
  if (details.length === 0) return null;
  return (
    <section>
      <h2 className={classes.sectionHeading}>Personal details</h2>
      <dl className={classes.details}>
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className={classes.detailLabel}>{label}</dt>
            <dd className={classes.detailValue}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Modern pages 2+: "<Full name> · Curriculum Vitae". */
export function RunningHeader({ name }: RunningHeaderProps) {
  return (
    <p className={classes.runningHeader}>
      {joinParts([name, "Curriculum Vitae"])}
    </p>
  );
}
