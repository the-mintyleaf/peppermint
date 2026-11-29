/**
 * The CV builder form's values, schema and conversions. The form owns the CV's
 * words (personal details and every section's entries); the Customizations panel
 * owns how it prints (layout, accent, font, section order and visibility). A save
 * writes the form's keys onto the stored content and keeps everything else.
 */

import { z } from "zod";

import {
  normalizeCvBuilderContent,
  type CvBuilderContent,
} from "./cvBuilderContent";
import type { CvBuilderFormValues, CvFormTab } from "./CvBuilderForm.types";

/** The content keys the form edits. Everything else belongs to the panel or passes through. */
const FORM_KEYS = [
  "personal",
  "summary",
  "educations",
  "experiences",
  "skills",
  "languages",
  "language_tests",
  "trainings",
  "references",
  "references_on_request",
  "custom",
] as const;

export function toCvFormValues(content: CvBuilderContent): CvBuilderFormValues {
  return Object.fromEntries(
    FORM_KEYS.map((key) => [key, structuredClone(content[key])]),
  ) as CvBuilderFormValues;
}

/** The form's values written onto the stored content (normalised), as a v2 body. */
export function toCvContent(
  values: CvBuilderFormValues,
  existing: unknown,
): CvBuilderContent {
  const base = normalizeCvBuilderContent(existing);
  const next: CvBuilderContent = { ...base };
  for (const key of FORM_KEYS) {
    (next as Record<string, unknown>)[key] = values[key];
  }
  // The B.S. note is a reminder to check the year, not something to keep.
  next.educations = values.educations.map((entry) => {
    const copy = { ...entry };
    delete copy.converted_from_bs;
    return copy;
  });
  return next;
}

const required = (label: string) =>
  z.string().trim().min(1, `${label} is required`);
const year = z
  .number()
  .int()
  .min(1950, "Enter a year from 1950")
  .max(2100, "Enter a real year")
  .nullable();

const monthOrder = (value: string) => value; // `YYYY-MM` sorts as text

export const cvBuilderSchema = z
  .object({
    personal: z
      .object({
        full_name: required("Full name"),
        email: z
          .string()
          .trim()
          .refine((v) => v === "" || z.string().email().safeParse(v).success, {
            message: "Enter an email address like name@example.com",
          }),
      })
      .passthrough(),
    educations: z.array(
      z
        .object({
          qualification: required("Qualification"),
          institution: required("Institution"),
          start_year: year,
          end_year: year,
        })
        .passthrough()
        .refine(
          (e) =>
            e.start_year === null ||
            e.end_year === null ||
            e.end_year >= e.start_year,
          {
            message: "End year must be after the start year",
            path: ["end_year"],
          },
        ),
    ),
    experiences: z.array(
      z
        .object({
          job_title: required("Job title"),
          employer: required("Employer"),
          start: z.string(),
          end: z.string(),
          is_current: z.boolean(),
        })
        .passthrough()
        .refine(
          (e) =>
            e.is_current ||
            e.start === "" ||
            e.end === "" ||
            monthOrder(e.end) >= monthOrder(e.start),
          { message: "End date must be after the start date", path: ["end"] },
        ),
    ),
    languages: z.array(
      z.object({ language: required("Language") }).passthrough(),
    ),
    language_tests: z.array(
      z
        .object({ test: required("Test"), overall: required("Overall score") })
        .passthrough(),
    ),
    trainings: z.array(
      z.object({ title: required("Title"), year }).passthrough(),
    ),
    // Each referee's name is required only while they print (see the superRefine).
    references: z.array(z.object({ name: z.string() }).passthrough()),
    references_on_request: z.boolean(),
    custom: z
      .object({
        title: z.string(),
        entries: z.array(
          z.object({ heading: required("Heading"), year }).passthrough(),
        ),
      })
      .passthrough()
      .refine((c) => c.entries.length === 0 || c.title.trim() !== "", {
        message: "Give the section a title",
        path: ["title"],
      }),
  })
  .superRefine((values, ctx) => {
    // "Available on request" hides the referees, so their fields can't hold errors.
    if (values.references_on_request) return;
    values.references.forEach((reference, index) => {
      if (reference.name.trim() === "") {
        ctx.addIssue({
          code: "custom",
          path: ["references", index, "name"],
          message: "Name is required",
        });
      }
    });
  });

/** Which tab a form error path belongs to (`educations.2.institution` → education). */
export function tabOfPath(path: string): CvFormTab {
  const head = path.split(".")[0];
  switch (head) {
    case "personal":
      return "personal";
    case "summary":
      return "summary";
    case "educations":
      return "education";
    case "experiences":
      return "experience";
    case "skills":
      return "skills";
    case "languages":
    case "language_tests":
      return "languages";
    case "trainings":
      return "training";
    case "references":
    case "references_on_request":
      return "references";
    default:
      return "custom";
  }
}

export const CV_FORM_TABS: { value: CvFormTab; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "summary", label: "Summary" },
  { value: "education", label: "Education" },
  { value: "experience", label: "Work experience" },
  { value: "skills", label: "Skills" },
  { value: "languages", label: "Languages & tests" },
  { value: "training", label: "Training & certificates" },
  { value: "references", label: "References" },
  { value: "custom", label: "Custom section" },
];

/** Error count per tab, from the form's flat error map. */
export function countErrorsByTab(
  errors: Record<string, unknown>,
): Record<CvFormTab, number> {
  const counts = Object.fromEntries(
    CV_FORM_TABS.map((t) => [t.value, 0]),
  ) as Record<CvFormTab, number>;
  for (const [path, message] of Object.entries(errors)) {
    if (message) counts[tabOfPath(path)] += 1;
  }
  return counts;
}

/** The entry count a tab shows ("Education 3"), or null for single-value tabs. */
export function entryCount(
  values: CvBuilderFormValues,
  tab: CvFormTab,
): number | null {
  switch (tab) {
    case "education":
      return values.educations.length;
    case "experience":
      return values.experiences.length;
    case "skills":
      return values.skills.length;
    case "languages":
      return values.languages.length + values.language_tests.length;
    case "training":
      return values.trainings.length;
    case "references":
      return values.references.length;
    case "custom":
      return values.custom.entries.length;
    default:
      return null;
  }
}
