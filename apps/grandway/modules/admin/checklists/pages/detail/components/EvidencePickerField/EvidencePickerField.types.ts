import type {
  FileOwnerRef,
  UploadedFile,
} from "@/modules/admin/uploaded-files/uploadedFiles.types";

export interface EvidencePickerFieldProps {
  applicantId: string;
  /** The checklist's journey. `null` lists the applicant's files only. */
  journeyId: string | null;
  /** The selected file id, or `null` for no evidence. */
  value: string | null;
  /** `null` means "remove the evidence". */
  onChange: (id: string | null) => void;
  disabled?: boolean;
}

/** One owner's band inside the field. `files` is `undefined` until that owner's request has data. */
export interface OwnerSectionProps {
  owner: FileOwnerRef;
  files: UploadedFile[] | undefined;
  failed: boolean;
}
