import type { ReactNode, RefCallback } from "react";
import type {
  CvBuilderContent,
  CvFontFamily,
  CvLayout,
  CvLanguageTest,
  CvPersonal,
  CvSectionKey,
  CvTemplateData,
} from "@/modules/documents/document-types/student-cv/cvBuilderContent";

export interface TemplateStudentCVProps {
  data: CvTemplateData;
}

/** What a layout (Classic or Modern) is given to print. */
export interface CvLayoutProps {
  content: CvBuilderContent;
  photoUrl: string;
}

/**
 * One column's overflow, as measured. A Modern first page has two columns (the
 * sidebar and the main column), so a page can hold two of these.
 */
export interface ColumnOverflow {
  /** 1-based page number. */
  page: number;
  /** The Modern sidebar, not a main column. */
  sidebar: boolean;
  /** How much of the column is cut off, in millimetres (rounded, at least 1). */
  overflowMm: number;
  /** The first section crossing the cut, if a section does. */
  section: CvSectionKey | null;
}

/** What every page and column of one CV reads. */
export interface CvRenderContextValue {
  layout: CvLayout;
  accent: string;
  fontFamily: CvFontFamily;
  /** The columns that overflow right now; empty until measured. */
  columns: ColumnOverflow[];
  /** A ref for page `page`'s sheet, so the overflow hook can measure it. */
  registerPage: (page: number) => RefCallback<HTMLDivElement>;
}

export interface PageFrameProps {
  /** 1-based page number. */
  page: number;
  children: ReactNode;
}

/** `classic`: the single column. `sidebar` + `main`: Modern page 1. `wide`: Modern pages 2+. */
export type ColumnVariant = "classic" | "sidebar" | "main" | "wide";

export interface ColumnProps {
  /** 1-based number of the page this column is on. */
  page: number;
  variant: ColumnVariant;
  children: ReactNode;
}

export interface OverflowBadgeProps {
  page: number;
}

export interface CvSectionProps {
  content: CvBuilderContent;
  /** Narrow rendering for the Modern sidebar. */
  compact?: boolean;
}

export interface SectionBlockProps extends CvSectionProps {
  sectionKey: CvSectionKey;
}

export interface SectionListProps extends CvSectionProps {
  keys: CvSectionKey[];
}

export interface LanguageTestsProps {
  tests: CvLanguageTest[];
  /** Stacked, for the Modern sidebar, instead of the table. */
  compact?: boolean;
}

export interface EntryProps {
  title: string;
  /** Right-aligned dates or year. */
  date?: string;
  subtitle?: string;
  children?: ReactNode;
}

export interface CvNameProps {
  name: string;
}

export interface CvPhotoProps {
  photoUrl: string;
  shape: "rect" | "circle";
}

export interface PersonalProps {
  personal: CvPersonal;
}

export interface ClassicHeaderProps extends PersonalProps {
  photoUrl: string;
}

export interface RunningHeaderProps {
  name: string;
}

/** A labelled personal detail, e.g. `{ label: "Phone", value: "98…" }`. */
export interface PersonalDetail {
  label: string;
  value: string;
}
