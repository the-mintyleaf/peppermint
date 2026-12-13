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
