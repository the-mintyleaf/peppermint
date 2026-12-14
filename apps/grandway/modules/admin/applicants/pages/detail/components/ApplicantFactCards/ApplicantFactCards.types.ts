import type { ReactNode } from "react";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface ApplicantFactCardProps {
  applicant: ApplicantDetail;
}

export interface ApplicantPersonalCardProps extends ApplicantFactCardProps {
  /** The photo control, for someone who may change the portrait. */
  photoControl?: ReactNode;
}

export interface ContactNumbersProps {
  numbers: ApplicantDetail["contact_numbers"];
}
