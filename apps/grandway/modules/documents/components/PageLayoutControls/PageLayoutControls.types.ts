import type { DocumentConfigBarProps } from "../../documents.types";
import type { PageGaps } from "../../utils/pageLayout";

export interface PageLayoutControlsProps extends Pick<
  DocumentConfigBarProps,
  "document" | "onUpdate" | "onPersist" | "disabled"
> {
  /** The gaps the document prints with when it stores none. */
  defaults: PageGaps;
  /** LOR/MOI: also offer the header line and the letter-no./date row switches. */
  headerSwitches?: boolean;
}

export interface PageGapInputProps {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (inches: number) => void;
}
