"use client";

import classes from "../StudentCv.module.css";
import type { EntryProps } from "../StudentCv.types";

/** One dated entry: bold title with the dates at the right, an italic subtitle, then details. */
export function Entry({ title, date, subtitle, children }: EntryProps) {
  return (
    <div>
      <div className={classes.entryHead}>
        <h3 className={classes.entryTitle}>{title}</h3>
        {date ? <span className={classes.entryDate}>{date}</span> : null}
      </div>
      {subtitle ? <p className={classes.entrySubtitle}>{subtitle}</p> : null}
      {children}
    </div>
  );
}
