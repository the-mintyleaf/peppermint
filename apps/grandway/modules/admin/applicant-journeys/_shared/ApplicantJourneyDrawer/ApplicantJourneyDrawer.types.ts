import type { ReactNode } from "react";
import type { Checklist } from "@/modules/admin/checklists/checklists.types";
import type { ApplicantJourney } from "../../applicantJourneys.types";

export interface ApplicantJourneyDrawerProps {
  /** Whose journeys. */
  applicantId: string;
  /** Open straight on this journey (a journeys-list row already knows which). */
  journeyId?: string;
  opened: boolean;
  onClose: () => void;
}

/** What the drawer is showing. `null` in state = the natural landing (see `landingView`). */
export type DrawerView =
  | { kind: "list" }
  | { kind: "add" }
  | { kind: "journey"; id: string };

export interface DrawerBodyProps {
  applicantId: string;
  journeyId?: string;
  view: DrawerView | null;
  onViewChange: (view: DrawerView) => void;
}

export interface DrawerHeaderProps {
  applicantName: string;
  /** Journeys still being worked (not completed, closed or deferred); `null` while the list loads. */
  activeCount: number | null;
  /** Shown as the heading's back control; absent on the list itself. */
  onBack?: () => void;
  /** Right-hand action (the list's Add journey). */
  action?: ReactNode;
}

export interface JourneyListPanelProps {
  applicantName: string;
  journeys: ApplicantJourney[];
  /** Active checklists, matched to journeys by `journey`. */
  checklists: Checklist[];
  truncated: boolean;
  onOpen: (journeyId: string) => void;
  onAdd: () => void;
}

export interface JourneyPanelProps {
  journeyId: string;
}

export interface JourneyCardProps {
  journey: ApplicantJourney;
  checklist: Checklist | undefined;
  onOpen: () => void;
}
