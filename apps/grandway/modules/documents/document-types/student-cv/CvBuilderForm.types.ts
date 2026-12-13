import type { ReactNode } from "react";
import type { ClipboardFieldBinder } from "@/modules/admin/clipboard";
import type { DocumentPrefill } from "../../documentPrefill.types";
import type { DocumentFormProps } from "../../documents.types";
import type { CvBuilderContent } from "./cvBuilderContent";

/** The form's values: the content keys it owns. */
export interface CvBuilderFormValues extends Record<string, unknown> {
  personal: CvBuilderContent["personal"];
  summary: string;
  educations: CvBuilderContent["educations"];
  experiences: CvBuilderContent["experiences"];
  skills: string[];
  languages: CvBuilderContent["languages"];
  language_tests: CvBuilderContent["language_tests"];
  trainings: CvBuilderContent["trainings"];
  references: CvBuilderContent["references"];
  references_on_request: boolean;
  custom: CvBuilderContent["custom"];
}

export type CvFormTab =
  | "personal"
  | "summary"
  | "education"
  | "experience"
  | "skills"
  | "languages"
  | "training"
  | "references"
  | "custom";

export interface CvBuilderFormBodyProps extends DocumentFormProps {
  /** The stored content, or `undefined` for a new CV. */
  existing: unknown;
  /** A new CV's seed, when the prefill was read. */
  prefill: DocumentPrefill | null;
  prefillFailed: boolean;
}

export interface CvSectionProps {
  disabled?: boolean;
}

export interface CvPersonalSectionProps extends CvSectionProps {
  applicantId: string | null;
  studentName?: string;
}

/** One input of a list entry, declared rather than hand-written per section. */
export interface CvEntryField {
  /** The key inside the entry (`institution`). */
  name: string;
  label: string;
  kind: "text" | "textarea" | "year" | "month" | "select";
  required?: boolean;
  placeholder?: string;
  description?: string;
  options?: { value: string; label: string }[];
  /** Columns on a 6-column grid; default 6 (full width). */
  span?: 1 | 2 | 3 | 4 | 6;
  /** Snippets button on free text (`cv.<list>.<name>`). */
  clipboard?: boolean;
  /** Disable the input for this entry (e.g. End while "currently work here"). */
  disabledWhen?: (entry: Record<string, unknown>) => boolean;
}

export interface CvListEditorProps {
  /** Form path of the array (`educations`, `custom.entries`). */
  path: string;
  /** "education", used in "Add education", "Remove education 2". */
  noun: string;
  fields: CvEntryField[];
  /** A blank entry for "Add". */
  blank: () => Record<string, unknown>;
  /** One-line summary of a saved entry ("BSc Computing, Tribhuvan University, 2019–2023"). */
  summarize: (entry: Record<string, unknown>) => string;
  emptyText: string;
  disabled?: boolean;
  /** Extra inputs rendered after the declared fields (e.g. "I currently work here"). */
  renderExtra?: (index: number) => ReactNode;
  /** A note shown on an entry (e.g. a converted B.S. year to check). */
  renderNote?: (entry: Record<string, unknown>) => ReactNode;
}

export interface CvTabErrorBadgeProps {
  count: number;
}

export interface CvEntryCardProps {
  path: string;
  index: number;
  count: number;
  noun: string;
  summary: string;
  note: ReactNode;
  open: boolean;
  disabled?: boolean;
  fields: CvEntryField[];
  extra: ReactNode;
  onToggle: () => void;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}

export interface CvEntryFieldsProps {
  path: string;
  index: number;
  fields: CvEntryField[];
  disabled?: boolean;
  extra: ReactNode;
}

export interface CvEntryInputProps {
  fieldPath: string;
  field: CvEntryField;
  disabled?: boolean;
  /** The snippets binder for this form (`bindClipboardFields`). */
  clip: ClipboardFieldBinder;
}

export interface CvBuilderTabsProps {
  tab: CvFormTab;
  onTabChange: (tab: CvFormTab) => void;
  applicantId: string | null;
  studentName?: string;
  disabled?: boolean;
}

export interface CvSubmitButtonProps {
  label: string;
  isLoading?: boolean;
  /** Validation failed: the error paths, so the form can open the first one's tab. */
  onInvalid: (errorPaths: string[]) => void;
}
