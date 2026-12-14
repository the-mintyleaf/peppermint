import type { ReactNode } from "react";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface WorkspaceHeaderProps {
  applicant: ApplicantDetail;
  /** The applicant's next action (the page's one filled button), when known. */
  nextAction?: ReactNode;
  /** Quick action: go to the note box. Omitted when notes can't be written. */
  onAddNote?: () => void;
  /** Quick action: open the new follow-up form. Omitted without the reach. */
  onAddFollowUp?: () => void;
  /** Quick action: open the guided new-journey form. */
  onNewJourney?: () => void;
  /** Class for the header surface (the page behind it is tinted). */
  className?: string;
}

export interface ContactLinkProps {
  /** `tel:` or `mailto:` target. */
  href: string;
  /** The number or address, shown and copied as-is. */
  value: string;
  /** What it is, for the copy button's name: "phone number", "email". */
  noun: string;
  icon: ReactNode;
}

export interface RecordMenuProps {
  applicant: ApplicantDetail;
}
