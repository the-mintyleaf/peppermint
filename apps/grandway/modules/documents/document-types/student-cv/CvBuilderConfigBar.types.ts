import type { CvBuilderContent, CvSectionSetting } from "./cvBuilderContent";

/** The keys the CV's Customizations panel writes. */
export type CvPanelChange = Partial<
  Pick<CvBuilderContent, "layout" | "accent" | "font_family" | "sections">
>;

export interface CvAccentPickerProps {
  value: string;
  disabled: boolean;
  onChange: (accent: string) => void;
}

export interface CvSectionListProps {
  content: CvBuilderContent;
  disabled: boolean;
  /** The section the template reports as crossing a page's cut, if any. */
  overflowSection: string | null;
  onChange: (sections: CvSectionSetting[]) => void;
}
