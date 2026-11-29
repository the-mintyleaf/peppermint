"use client";

import classes from "../../StudentCv.module.css";
import type { LanguageTestsProps } from "../../StudentCv.types";
import { formatDate, joinParts } from "../../StudentCv.utils";

/** The table's band columns: a one-letter heading, spelled out for screen readers. */
const BANDS = [
  { key: "listening", short: "L", label: "Listening" },
  { key: "reading", short: "R", label: "Reading" },
  { key: "writing", short: "W", label: "Writing" },
  { key: "speaking", short: "S", label: "Speaking" },
] as const;

/** Test, Overall (bold), L, R, W, S, Date. */
function TestsTable({ tests }: LanguageTestsProps) {
  return (
    <table className={classes.tests}>
      <thead>
        <tr>
          <th scope="col">Test</th>
          <th scope="col">Overall</th>
          {BANDS.map((band) => (
            <th key={band.key} scope="col" abbr={band.label}>
              {band.short}
            </th>
          ))}
          <th scope="col">Date</th>
        </tr>
      </thead>
      <tbody>
        {tests.map((test, i) => (
          <tr key={i}>
            <td>{test.test}</td>
            <td className={classes.testOverall}>{test.overall}</td>
            {BANDS.map((band) => (
              <td key={band.key}>{test[band.key]}</td>
            ))}
            <td>{formatDate(test.test_date)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The same scores, stacked: seven columns do not fit the 46mm sidebar. */
function TestsStack({ tests }: LanguageTestsProps) {
  return (
    <ul className={classes.stack}>
      {tests.map((test, i) => (
        <li key={i}>
          <p>
            {test.test}{" "}
            <span className={classes.testOverall}>{test.overall}</span>
          </p>
          <p className={classes.testMeta}>
            {joinParts(
              BANDS.map((band) =>
                test[band.key].trim()
                  ? `${band.short} ${test[band.key].trim()}`
                  : "",
              ),
            )}
          </p>
          <p className={classes.testMeta}>{formatDate(test.test_date)}</p>
        </li>
      ))}
    </ul>
  );
}

export function LanguageTests({ tests, compact }: LanguageTestsProps) {
  if (tests.length === 0) return null;
  return compact ? <TestsStack tests={tests} /> : <TestsTable tests={tests} />;
}
