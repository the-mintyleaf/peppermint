import type { Document } from "../../documents.types";

export interface IncomeSyncBannerProps {
  /** The follower letter's type (`woda-tax-clearance`, …). */
  documentType: string;
  /** The form's current values, which carry the link flags. */
  values: Record<string, unknown>;
  /** The applicant's documents in the editor. */
  documents: Document[];
  /** Form field name → its label, for naming the fields a relink replaces. */
  fieldLabels: Record<string, string>;
  disabled?: boolean;
  /** Link to `master` (already confirmed): copy its fields in and lock them. */
  onLink: (master: Document) => void;
  /** Stop following: the fields unlock and keep their values. */
  onUnlink: () => void;
  /** Go and edit `master`'s fields instead. */
  onEditMaster: (master: Document) => void;
}

export interface IncomeMasterNoteProps {
  /** The letters linked to this Annual income letter. */
  followers: Document[];
}
