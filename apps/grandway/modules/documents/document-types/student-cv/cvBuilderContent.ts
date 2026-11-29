/**
 * The CV builder's stored content (`student-cv`, `cv_version: 2`) and the pure
 * rules around it: defaults, reading older CVs, and seeding a new CV from the
 * applicant prefill. No React, no API.
 *
 * Older `student-cv` documents (v1) hold only `{ summary, skills, experience }`,
 * always empty, plus possibly `image` and `headerProps`. They read as v2
 * defaults, keeping those passthrough keys and a non-empty `summary`.
 */

import type { DocumentPrefill } from "../../documentPrefill.types";

export const CV_BUILDER_VERSION = 2;

export type CvLayout = "classic" | "modern";
export type CvFontFamily = "sans" | "serif";

/** The sections that can be shown, hidden and reordered. Personal is always first. */
export const CV_SECTION_KEYS = [
  "summary",
  "education",
  "experience",
  "skills",
  "languages",
  "training",
  "references",
  "custom",
] as const;
export type CvSectionKey = (typeof CV_SECTION_KEYS)[number];

export const CV_SECTION_LABELS: Record<CvSectionKey, string> = {
  summary: "Summary",
  education: "Education",
  experience: "Work experience",
  skills: "Skills",
  languages: "Languages & tests",
  training: "Training & certificates",
  references: "References",
  custom: "Custom section",
};

export interface CvSectionSetting {
  key: CvSectionKey;
  visible: boolean;
  /** Print this section at the top of a new sheet. */
  page_break_before: boolean;
}

export interface CvPersonal {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  /** `YYYY-MM-DD` or `""`. */
  date_of_birth: string;
  nationality: string;
  gender: string;
  passport_number: string;
}

export interface CvEducation {
  qualification: string;
  institution: string;
  country: string;
  start_year: number | null;
  end_year: number | null;
  result: string;
  /** Set when seeded from B.S. years, e.g. "2076–2080": the form asks to check them. */
  converted_from_bs?: string;
}

export interface CvExperience {
  job_title: string;
  employer: string;
  location: string;
  /** `YYYY-MM` or `""`. */
  start: string;
  end: string;
  is_current: boolean;
  /** One responsibility per line, printed as bullets. */
  responsibilities: string;
}

export type CvLanguageLevel = "native" | "fluent" | "intermediate" | "basic";

export const CV_LANGUAGE_LEVEL_LABELS: Record<CvLanguageLevel, string> = {
  native: "Native",
  fluent: "Fluent",
  intermediate: "Intermediate",
  basic: "Basic",
};

export interface CvLanguage {
  language: string;
  level: CvLanguageLevel | "";
}

export interface CvLanguageTest {
  test: string;
  overall: string;
  listening: string;
  reading: string;
  writing: string;
  speaking: string;
  /** `YYYY-MM-DD` or `""`. */
  test_date: string;
  certificate_number: string;
}

export interface CvTraining {
  title: string;
  provider: string;
  year: number | null;
}

export interface CvReference {
  name: string;
  position: string;
  organisation: string;
  email: string;
  phone: string;
}

export interface CvCustomEntry {
  heading: string;
  detail: string;
  year: number | null;
}

export interface CvBuilderContent {
  cv_version: typeof CV_BUILDER_VERSION;
  layout: CvLayout;
  /** One of `CV_ACCENTS`' values. */
  accent: string;
  font_family: CvFontFamily;
  /** Print order of every section in `CV_SECTION_KEYS`, with its visibility. */
  sections: CvSectionSetting[];
  personal: CvPersonal;
  summary: string;
  educations: CvEducation[];
  experiences: CvExperience[];
  skills: string[];
  languages: CvLanguage[];
  language_tests: CvLanguageTest[];
  trainings: CvTraining[];
  references: CvReference[];
  /** Print "Available on request" instead of the referees. */
  references_on_request: boolean;
  custom: { title: string; entries: CvCustomEntry[] };
  /** Passthrough keys the builder does not own (photo URL override, page gaps). */
  [key: string]: unknown;
}

/** Accent swatches: all dark enough for coloured heading text on white. */
export const CV_ACCENTS = [
  { label: "Charcoal", value: "#1F2937" },
  { label: "Navy", value: "#1E3A5F" },
  { label: "Blue", value: "#1558D6" },
  { label: "Teal", value: "#0F766E" },
  { label: "Forest", value: "#166534" },
  { label: "Maroon", value: "#7F1D1D" },
  { label: "Plum", value: "#6B21A8" },
  { label: "Slate", value: "#334155" },
] as const;

export const DEFAULT_CV_ACCENT = CV_ACCENTS[0].value;

export function defaultSections(): CvSectionSetting[] {
  return CV_SECTION_KEYS.map((key) => ({
    key,
    visible: true,
    page_break_before: false,
  }));
}

export function emptyPersonal(): CvPersonal {
  return {
    full_name: "",
    email: "",
    phone: "",
    address: "",
    date_of_birth: "",
    nationality: "",
    gender: "",
    passport_number: "",
  };
}

export function defaultCvBuilderContent(): CvBuilderContent {
  return {
    cv_version: CV_BUILDER_VERSION,
    layout: "classic",
    accent: DEFAULT_CV_ACCENT,
    font_family: "sans",
    sections: defaultSections(),
    personal: emptyPersonal(),
    summary: "",
    educations: [],
    experiences: [],
    skills: [],
    languages: [
      { language: "Nepali", level: "native" },
      { language: "English", level: "fluent" },
    ],
    language_tests: [],
    trainings: [],
    references: [],
    references_on_request: false,
    custom: { title: "", entries: [] },
  };
}

type Raw = Record<string, unknown>;

const str = (value: unknown) => (typeof value === "string" ? value : "");
const arr = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((v): v is Raw => !!v && typeof v === "object")
    : [];
const yearOrNull = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

/** Whether stored content is a v2 builder body (anything else is an older CV). */
export function isCvBuilderContent(content: unknown): boolean {
  return (content as Raw | null)?.cv_version === CV_BUILDER_VERSION;
}

/**
 * The section list as stored, completed and cleaned: every known key exactly
 * once, in the stored order, any missing key appended visible.
 */
function readSections(value: unknown): CvSectionSetting[] {
  const seen = new Set<CvSectionKey>();
  const out: CvSectionSetting[] = [];
  for (const raw of arr(value)) {
    const key = raw.key as CvSectionKey;
    if (!CV_SECTION_KEYS.includes(key) || seen.has(key)) continue;
    seen.add(key);
    out.push({
      key,
      visible: raw.visible !== false,
      page_break_before: raw.page_break_before === true,
    });
  }
  for (const key of CV_SECTION_KEYS) {
    if (!seen.has(key)) {
      out.push({ key, visible: true, page_break_before: false });
    }
  }
  return out;
}

/**
 * Any stored `student-cv` content → a complete v2 body. A v1 body becomes the
 * defaults plus its passthrough keys (and its summary, if it has one). A v2 body
 * is completed field by field, so a missing or malformed key never crashes the
 * form or the template.
 */
export function normalizeCvBuilderContent(content: unknown): CvBuilderContent {
  const raw = (content ?? {}) as Raw;
  const defaults = defaultCvBuilderContent();
  if (!isCvBuilderContent(raw)) {
    // v1: drop its three legacy strings, keep everything else it carries.
    const { summary, ...rest } = raw;
    delete rest.skills;
    delete rest.experience;
    return { ...rest, ...defaults, summary: str(summary) };
  }
  const personal = (raw.personal ?? {}) as Raw;
  const custom = (raw.custom ?? {}) as Raw;
  return {
    ...raw,
    cv_version: CV_BUILDER_VERSION,
    layout: raw.layout === "modern" ? "modern" : "classic",
    accent: CV_ACCENTS.some((a) => a.value === raw.accent)
      ? (raw.accent as string)
      : DEFAULT_CV_ACCENT,
    font_family: raw.font_family === "serif" ? "serif" : "sans",
    sections: readSections(raw.sections),
    personal: {
      ...emptyPersonal(),
      ...Object.fromEntries(
        Object.keys(emptyPersonal()).map((k) => [k, str(personal[k])]),
      ),
    },
    summary: str(raw.summary),
    educations: arr(raw.educations).map((e) => ({
      qualification: str(e.qualification),
      institution: str(e.institution),
      country: str(e.country),
      start_year: yearOrNull(e.start_year),
      end_year: yearOrNull(e.end_year),
      result: str(e.result),
      ...(str(e.converted_from_bs)
        ? { converted_from_bs: str(e.converted_from_bs) }
        : {}),
    })),
    experiences: arr(raw.experiences).map((e) => ({
      job_title: str(e.job_title),
      employer: str(e.employer),
      location: str(e.location),
      start: str(e.start),
      end: str(e.end),
      is_current: e.is_current === true,
      responsibilities: str(e.responsibilities),
    })),
    skills: Array.isArray(raw.skills)
      ? raw.skills.filter((s): s is string => typeof s === "string")
      : [],
    languages: arr(raw.languages).map((l) => ({
      language: str(l.language),
      level: (Object.keys(CV_LANGUAGE_LEVEL_LABELS).includes(str(l.level))
        ? l.level
        : "") as CvLanguageLevel | "",
    })),
    language_tests: arr(raw.language_tests).map((t) => ({
      test: str(t.test),
      overall: str(t.overall),
      listening: str(t.listening),
      reading: str(t.reading),
      writing: str(t.writing),
      speaking: str(t.speaking),
      test_date: str(t.test_date),
      certificate_number: str(t.certificate_number),
    })),
    trainings: arr(raw.trainings).map((t) => ({
      title: str(t.title),
      provider: str(t.provider),
      year: yearOrNull(t.year),
    })),
    references: arr(raw.references).map((r) => ({
      name: str(r.name),
      position: str(r.position),
      organisation: str(r.organisation),
      email: str(r.email),
      phone: str(r.phone),
    })),
    references_on_request: raw.references_on_request === true,
    custom: {
      title: str(custom.title),
      entries: arr(custom.entries).map((e) => ({
        heading: str(e.heading),
        detail: str(e.detail),
        year: yearOrNull(e.year),
      })),
    },
  };
}

/** B.S. year → A.D. year (the A.D. year in which that B.S. year mostly falls). */
export function bsYearToAd(year: number): number {
  return year - 57;
}

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

const nonEmpty = (value: string | null | undefined) => value ?? "";

/**
 * A NEW CV from the applicant prefill: personal details, education (newest
 * first, B.S. years converted to A.D. and flagged) and language tests. Everything
 * stays editable; nothing is re-seeded later.
 */
export function seedCvFromPrefill(
  base: CvBuilderContent,
  prefill: DocumentPrefill,
): CvBuilderContent {
  const a = prefill.applicant;
  const address =
    a.currentAddress?.formatted || a.permanentAddress?.formatted || "";
  // Newest first, compared in A.D.: a B.S. 2076 finish is older than A.D. 2022.
  const adEnd = (e: DocumentPrefill["educations"][number]) =>
    e.completionYear === null
      ? 0
      : e.yearCalendar === "bs"
        ? bsYearToAd(e.completionYear)
        : e.completionYear;
  const educations: CvEducation[] = [...prefill.educations]
    .sort((x, y) => adEnd(y) - adEnd(x))
    .map((e) => {
      const isBs = e.yearCalendar === "bs";
      const convert = (year: number | null) =>
        year !== null && isBs ? bsYearToAd(year) : year;
      const bsRange = [e.startYear, e.completionYear]
        .filter((y): y is number => y !== null)
        .join("–");
      return {
        qualification: e.qualification || e.level,
        institution: e.institution,
        country: e.country,
        start_year: convert(e.startYear),
        end_year: convert(e.completionYear),
        result: e.score ? `${e.scoreType || "Score"} ${e.score}`.trim() : "",
        ...(isBs && bsRange ? { converted_from_bs: bsRange } : {}),
      };
    });
  return {
    ...base,
    personal: {
      full_name: a.fullName,
      email: a.primaryEmail,
      phone: a.primaryPhone,
      address,
      date_of_birth: nonEmpty(a.dateOfBirth),
      nationality: a.nationality,
      gender: GENDER_LABELS[a.gender] ?? "",
      passport_number: a.passportNo,
    },
    educations,
    language_tests: prefill.languageTests.map((t) => ({
      test: t.testType,
      overall: nonEmpty(t.overallScore),
      listening: nonEmpty(t.listeningScore),
      reading: nonEmpty(t.readingScore),
      writing: nonEmpty(t.writingScore),
      speaking: nonEmpty(t.speakingScore),
      test_date: nonEmpty(t.testDate),
      certificate_number: t.certificateNumber,
    })),
  };
}

/** Sections that have nothing to print (the panel marks them "Empty"). */
export function isSectionEmpty(
  content: CvBuilderContent,
  key: CvSectionKey,
): boolean {
  switch (key) {
    case "summary":
      return content.summary.trim() === "";
    case "education":
      return content.educations.length === 0;
    case "experience":
      return content.experiences.length === 0;
    case "skills":
      return content.skills.length === 0;
    case "languages":
      return (
        content.languages.length === 0 && content.language_tests.length === 0
      );
    case "training":
      return content.trainings.length === 0;
    case "references":
      return content.references.length === 0 && !content.references_on_request;
    case "custom":
      return content.custom.entries.length === 0;
  }
}

/** What the CV template receives: the complete content and the resolved photo. */
export interface CvTemplateData {
  content: CvBuilderContent;
  /** The photo to print (the applicant's photograph or a stored override), or `""`. */
  photoUrl: string;
  /** The document, so the template can report page overflow for it. */
  documentId: string;
}
