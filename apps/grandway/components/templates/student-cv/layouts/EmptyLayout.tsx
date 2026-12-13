"use client";

import { Column, PageFrame } from "../components/PageFrame";
import { CvName } from "../components/Personal";
import classes from "../StudentCv.module.css";
import type { CvNameProps } from "../StudentCv.types";

/** A CV nobody has filled in yet: the name, and (on screen only) where to start. */
export function EmptyLayout({ name }: CvNameProps) {
  return (
    <PageFrame page={1}>
      <Column page={1} variant="classic">
        <CvName name={name} />
        <p className={`${classes.hint} ${classes.screenOnly}`}>
          Open Edit fields to build this CV.
        </p>
      </Column>
    </PageFrame>
  );
}
