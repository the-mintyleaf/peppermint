import type { ApplicantJourney } from "@/modules/admin/applicant-journeys/applicantJourneys.types";
import type { Checklist } from "@/modules/admin/checklists/checklists.types";

export interface JourneyRailProps {
  applicantId: string;
  journeys: ApplicantJourney[];
  /** Active checklists, matched to their journey by `journey`. */
  checklists: Checklist[];
  /** Journeys with an offer awaiting the applicant's reply. */
  awaitingReply?: ReadonlySet<string>;
  selectedId: string | null;
  truncated: boolean;
  onSelect: (journeyId: string) => void;
  onCreate: () => void;
}

export interface JourneyRailItemProps {
  journey: ApplicantJourney;
  checklist: Checklist | undefined;
  awaitingReply: boolean;
  selected: boolean;
  onSelect: () => void;
}
