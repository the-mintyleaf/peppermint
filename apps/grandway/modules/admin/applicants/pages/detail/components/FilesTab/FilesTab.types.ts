import type {
  ApplicantFilesResult,
  FileOwnerRef,
} from "@/modules/admin/uploaded-files/uploadedFiles.types";

import type { ApplicantDetail } from "../../../../applicants.types";

export interface FilesTabProps {
  applicant: ApplicantDetail;
  /** The applicant, then each journey, then each offer. */
  owners: FileOwnerRef[];
  /** The fan-out over `owners`, shared with the next-action rules. */
  files: ApplicantFilesResult;
}

export interface ReviewStripProps {
  files: ApplicantFilesResult;
}
