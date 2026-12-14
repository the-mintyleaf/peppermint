import type { ApplicantDetail } from "../../../../applicants.types";

export interface ApplicantPeopleCardProps {
  applicant: ApplicantDetail;
}

export interface PersonRowProps {
  name: string;
  relationship: string;
  facts: string[];
}
