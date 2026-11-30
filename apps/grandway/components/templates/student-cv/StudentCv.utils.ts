import {
  CV_SECTION_KEYS,
  defaultCvBuilderContent,
  isSectionEmpty,
  type CvBuilderContent,
  type CvExperience,
  type CvFontFamily,
  type CvLanguage,
  type CvPersonal,
  type CvSectionKey,
} from "@/modules/documents/document-types/student-cv/cvBuilderContent";
import type { CvPageOverflow } from "@/modules/documents/document-types/student-cv/cvOverflow";
import type { ColumnOverflow, PersonalDetail } from "./StudentCv.types";

export const A4_HEIGHT_MM = 297;
export const PART_SEPARATOR = " · ";

/** Less than this is rounding, not an overflow. */
const OVERFLOW_TOLERANCE_MM = 0.5;

export const CV_FONT_STACKS: Record<CvFontFamily, string> = {
  sans: "Arial, Helvetica, sans-serif",
  serif: 'Georgia, "Times New Roman", serif',
};

/** The sections the Modern layout prints in its sidebar, in this order. */
export const MODERN_SIDEBAR_SECTIONS: readonly CvSectionKey[] = [
  "skills",
  "languages",
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** The non-empty parts, trimmed and joined with " · ". */
export function joinParts(
  parts: (string | null | undefined)[],
  separator = PART_SEPARATOR,
): string {
  return parts
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(separator);
}

/** `YYYY-MM` → "Apr 2023". Anything else is returned as typed. */
export function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(value.trim());
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  return match && month ? `${month} ${match[1]}` : value.trim();
}

/** `YYYY-MM-DD` → "12 Mar 2024". Anything else is returned as typed. */
export function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  return match && month
    ? `${Number(match[3])} ${month} ${match[1]}`
    : value.trim();
}

/** "2019 – 2023", or the single year there is, or "". */
export function formatYears(start: number | null, end: number | null): string {
  if (start !== null && end !== null && start !== end) {
    return `${start} – ${end}`;
  }
  return String(end ?? start ?? "");
}

/** "Apr 2023 – Present" for a current job, else "Apr 2023 – Jun 2024". */
export function formatExperienceDates(experience: CvExperience): string {
  const end = experience.is_current ? "Present" : formatMonth(experience.end);
  return joinParts([formatMonth(experience.start), end], " – ");
}

/** One bullet per non-empty line, without a typed leading bullet or dash. */
export function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

/** The Classic contact line's parts: only what is filled. */
export function contactParts(personal: CvPersonal): string[] {
  const born = personal.date_of_birth.trim()
    ? `Born ${formatDate(personal.date_of_birth)}`
    : "";
  return [
    personal.email,
    personal.phone,
    personal.address,
    personal.nationality,
    born,
  ]
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Gender and passport number, each only when filled. */
export function identityDetails(personal: CvPersonal): PersonalDetail[] {
  return [
    { label: "Gender", value: personal.gender.trim() },
    { label: "Passport no.", value: personal.passport_number.trim() },
  ].filter((detail) => detail.value !== "");
}

/** Every filled personal detail, labelled, for the Modern sidebar. */
export function personalDetails(personal: CvPersonal): PersonalDetail[] {
  return [
    { label: "Email", value: personal.email.trim() },
    { label: "Phone", value: personal.phone.trim() },
    { label: "Address", value: personal.address.trim() },
    { label: "Nationality", value: personal.nationality.trim() },
    { label: "Date of birth", value: formatDate(personal.date_of_birth) },
    ...identityDetails(personal),
  ].filter((detail) => detail.value !== "");
}

/**
 * The sections that print, grouped into pages: in `content.sections` order,
 * without the hidden and the empty ones, a new page starting at each section
 * marked `page_break_before`. Page 1 always exists (it carries the name).
 */
export function paginateSections(
  content: CvBuilderContent,
  exclude: readonly CvSectionKey[] = [],
): CvSectionKey[][] {
  const pages: CvSectionKey[][] = [[]];
  for (const section of content.sections) {
    if (!section.visible || isSectionEmpty(content, section.key)) continue;
    if (exclude.includes(section.key)) continue;
    if (section.page_break_before) pages.push([]);
    pages[pages.length - 1].push(section.key);
  }
  return pages;
}

/** The Modern sidebar's sections: the visible, non-empty ones of its fixed set. */
export function sidebarSections(content: CvBuilderContent): CvSectionKey[] {
  return MODERN_SIDEBAR_SECTIONS.filter((key) => {
    const setting = content.sections.find((section) => section.key === key);
    return setting?.visible === true && !isSectionEmpty(content, key);
  });
}

function sameLanguages(a: CvLanguage[], b: CvLanguage[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (item, i) => item.language === b[i].language && item.level === b[i].level,
    )
  );
}

/**
 * A CV nobody has filled in yet: nothing but (perhaps) a name and the two
 * languages every new CV starts with.
 */
export function isEmptyCv(content: CvBuilderContent): boolean {
  const hasPersonal = Object.entries(content.personal).some(
    ([key, value]) => key !== "full_name" && value.trim() !== "",
  );
  const untouchedLanguages =
    content.language_tests.length === 0 &&
    (content.languages.length === 0 ||
      sameLanguages(content.languages, defaultCvBuilderContent().languages));
  return (
    !hasPersonal &&
    untouchedLanguages &&
    CV_SECTION_KEYS.every(
      (key) => key === "languages" || isSectionEmpty(content, key),
    )
  );
}

function isSectionKey(value: string | undefined): value is CvSectionKey {
  return CV_SECTION_KEYS.includes(value as CvSectionKey);
}

/** The first section of `flow` that reaches past `cut` (a viewport y). */
function firstSectionPast(flow: HTMLElement, cut: number): CvSectionKey | null {
  const sections = flow.querySelectorAll<HTMLElement>("[data-cv-section]");
  for (const section of sections) {
    const key = section.dataset.cvSection;
    if (section.getBoundingClientRect().bottom > cut + 0.5 && isSectionKey(key))
      return key;
  }
  return null;
}

/**
 * One column: how far its content (`[data-cv-flow]`) runs past its usable
 * height (`[data-cv-frame]`, the sheet minus the page gaps and the margins).
 * Millimetres come from the sheet's own rendered height, so a zoomed or scaled
 * preview measures the same as paper.
 */
function measureColumn(
  sheet: HTMLElement,
  page: number,
  frame: HTMLElement,
): ColumnOverflow | null {
  const flow = frame.querySelector<HTMLElement>("[data-cv-flow]");
  const pxPerMm = sheet.getBoundingClientRect().height / A4_HEIGHT_MM;
  if (!flow || pxPerMm <= 0) return null;
  const cut = frame.getBoundingClientRect().bottom;
  const overflowMm = (flow.getBoundingClientRect().bottom - cut) / pxPerMm;
  if (overflowMm < OVERFLOW_TOLERANCE_MM) return null;
  return {
    page,
    sidebar: frame.dataset.cvSidebar === "true",
    overflowMm: Math.max(1, Math.round(overflowMm)),
    section: firstSectionPast(flow, cut),
  };
}

/** Every overflowing column of every registered sheet, in page order. */
export function measureSheets(
  sheets: Map<number, HTMLElement>,
): ColumnOverflow[] {
  const result: ColumnOverflow[] = [];
  const pages = [...sheets.entries()].sort(([a], [b]) => a - b);
  for (const [page, sheet] of pages) {
    const frames = sheet.querySelectorAll<HTMLElement>("[data-cv-frame]");
    for (const frame of frames) {
      const overflow = measureColumn(sheet, page, frame);
      if (overflow) result.push(overflow);
    }
  }
  return result;
}

/**
 * One page's overflow out of its columns' (or `null` when it fits). The main
 * column is named when it overflows; `sidebar` is set only when the sidebar
 * alone does. The size is the worst of the page's columns.
 */
export function pageOverflow(
  columns: ColumnOverflow[],
  page: number,
): CvPageOverflow | null {
  const onPage = columns.filter((column) => column.page === page);
  const lead = onPage.find((column) => !column.sidebar) ?? onPage[0];
  if (!lead) return null;
  return {
    page,
    overflowMm: Math.max(...onPage.map((column) => column.overflowMm)),
    section: lead.section,
    sidebar: lead.sidebar,
  };
}

/** What is reported to the Customizations panel: one entry per overflowing page. */
export function toPageOverflows(columns: ColumnOverflow[]): CvPageOverflow[] {
  const pages = [...new Set(columns.map((column) => column.page))];
  return pages
    .map((page) => pageOverflow(columns, page))
    .filter((overflow): overflow is CvPageOverflow => overflow !== null);
}
