import type { ApplicantJourneyDetail } from "@/modules/admin/applicant-journeys/applicantJourneys.types";

export interface NewJourneyModalProps {
  applicantId: string;
  opened: boolean;
  onClose: () => void;
  onCreated?: (journey: ApplicantJourneyDetail) => void;
}

export interface EditJourneyModalProps {
  journeyId: string | null;
  onClose: () => void;
}
