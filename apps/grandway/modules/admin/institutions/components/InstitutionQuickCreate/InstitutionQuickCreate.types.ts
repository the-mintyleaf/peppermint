import type { Institution } from "../../institutions.types";

export interface InstitutionQuickCreateProps {
  /** The name typed in the institution picker; the panel starts from it. */
  initialName: string;
  disabled?: boolean;
  /** Called with the new institution once it is created. */
  onCreated: (institution: Institution) => void;
  onCancel: () => void;
}
