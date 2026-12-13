"use client";

import { notifications, useQuery, useQueryClient } from "@peppermint/ui";
import { useAppMutation } from "@peppermint/admin";
import type { QueryParams } from "@peppermint/admin";
// Concrete-file imports of the `checklists` module (never its barrel): a
// journey's checklist is started from here (`useAddJourney`,
// `useSetUpJourneyChecklist`), so its cache keys are invalidated here too.
import { getApiErrorMessage } from "@/lib/authErrorMessages";
import {
  awaitingChecklistKey,
  checklistQueryKeys,
} from "@/modules/admin/checklists/checklists.queryKeys";
import type { ChecklistDetail } from "@/modules/admin/checklists/checklists.types";
import {
  changeJourneyStage,
  closeJourney,
  createJourney,
  deferJourney,
  fetchJourneyHistory,
  getJourney,
  listJourneys,
  reopenJourney,
  updateJourney,
} from "./applicantJourneys.api";
import { startJourneyChecklist } from "./applicantJourneys.checklist";
import {
  journeyHistoryKey,
  journeyQueryKeys,
} from "./applicantJourneys.queryKeys";
import type {
  ApplicantJourneyDetail,
  ChecklistStart,
  JourneyClosePayload,
  JourneyCreatePayload,
  JourneyDeferPayload,
  JourneyReopenPayload,
  JourneyStageChangePayload,
  JourneyUpdatePayload,
} from "./applicantJourneys.types";

/**
 * Standalone paginated fetch over `GET /journeys/` — independent of the
 * worklist's own `ModalTableShell` wiring, so any other consumer can just
 * ask for a filtered page of journeys. Exported from the module barrel for
 * exactly that reason: the workspace `JourneysTab` (in the `applicants` module's
 * detail page) calls this with `{ filters: { applicant: id } }` rather than
 * re-deriving the fetch (`docs/backend/applicant-journeys/FLOWS.md` "Record a
 * new study objective" — the per-person view is the primary entry point).
 */
export function useJourneyList(params?: QueryParams) {
  return useQuery({
    queryKey: journeyQueryKeys.list(params),
    queryFn: () => listJourneys(params),
  });
}

/** Full detail for the detail page and the edit form's prefill — always the real fetch. */
export function useJourneyDetail(journeyId: string | null) {
  return useQuery({
    queryKey: journeyId
      ? journeyQueryKeys.detail(journeyId)
      : ["applicant-journeys.journeys", "detail", "none"],
    queryFn: () => getJourney(journeyId as string),
    enabled: journeyId !== null,
  });
}

export function useJourneyHistory(journeyId: string | null) {
  return useQuery({
    queryKey: journeyId
      ? journeyHistoryKey(journeyId)
      : ["applicant-journeys.journeys", "detail", "none", "history"],
    queryFn: () => fetchJourneyHistory(journeyId as string),
    enabled: journeyId !== null,
  });
}

/**
 * Every lifecycle mutation invalidates the worklist's list (so filtered
 * views/pagination refresh) and this journey's own detail query.
 * `journeyHistoryKey(id)` is `[...detail(id), "history"]`, so `detail(id)` is
 * a strict prefix — invalidating it alone already refreshes an open History
 * panel too (same reasoning as `leadManagement.hooks.ts`).
 */
function invalidateKeysFor(journeyId: string) {
  return [journeyQueryKeys.lists(), journeyQueryKeys.detail(journeyId)];
}

/**
 * Plain stage change — no checklist side effect. The stage switch asks
 * instead: on a move into Profile Building it checks for an existing checklist
 * and, when there is none, opens the checklist chooser
 * (`JourneyStageSwitch.hooks.ts` → `useChecklistPrompt`), so the choice stays
 * with staff.
 */
export function useChangeJourneyStage(journeyId: string) {
  return useAppMutation<unknown, JourneyStageChangePayload>({
    mutationFn: (body) => changeJourneyStage(journeyId, body),
    successMessage: "Stage updated.",
    errorTitle: "Couldn't update stage",
    invalidateKeys: invalidateKeysFor(journeyId),
  });
}

export function useDeferJourney(journeyId: string) {
  return useAppMutation<unknown, JourneyDeferPayload>({
    mutationFn: (body) => deferJourney(journeyId, body),
    successMessage: "Journey deferred.",
    errorTitle: "Couldn't defer journey",
    invalidateKeys: invalidateKeysFor(journeyId),
  });
}

export function useCloseJourney(journeyId: string) {
  return useAppMutation<unknown, JourneyClosePayload>({
    mutationFn: (body) => closeJourney(journeyId, body),
    successMessage: "Journey closed.",
    errorTitle: "Couldn't close journey",
    invalidateKeys: invalidateKeysFor(journeyId),
  });
}

export function useReopenJourney(journeyId: string) {
  return useAppMutation<unknown, JourneyReopenPayload>({
    mutationFn: (body) => reopenJourney(journeyId, body),
    successMessage: "Journey reopened.",
    errorTitle: "Couldn't reopen journey",
    invalidateKeys: invalidateKeysFor(journeyId),
  });
}

/**
 * A bare journey create with no checklist step — kept for the module barrel's
 * public API only. In-app adding goes through `useAddJourney` (journey +
 * chosen checklist); `JourneyWorklist`'s `ModalTableShell` calls
 * `createJourney` directly.
 */
export function useCreateJourney() {
  return useAppMutation<ApplicantJourneyDetail, JourneyCreatePayload>({
    mutationFn: (body) => createJourney(body),
    successMessage: "Journey created.",
    errorTitle: "Couldn't create journey",
    invalidateKeys: [journeyQueryKeys.lists()],
  });
}

export function useUpdateJourney(journeyId: string) {
  return useAppMutation<ApplicantJourneyDetail, JourneyUpdatePayload>({
    mutationFn: (body) => updateJourney(journeyId, body),
    successMessage: "Journey updated.",
    errorTitle: "Couldn't update journey",
    invalidateKeys: invalidateKeysFor(journeyId),
  });
}

export interface AddJourneyVariables {
  journey: JourneyCreatePayload;
  checklist: ChecklistStart;
}

export interface AddJourneyResult {
  journey: ApplicantJourneyDetail;
  /** Why the checklist could not be started (the journey exists — offer it again from there); `null` on success. */
  checklistError: string | null;
}

/**
 * The guided "Add journey": create the journey, then start the checklist the
 * operator picked for it, as one action. The two requests are not atomic, so a
 * failed second step is *not* thrown — the journey is real, and an error toast
 * would invite a retry that creates a duplicate. It comes back as
 * `checklistError` instead, with a warning that points at the journey, whose
 * Checklist panel offers the same choice again.
 */
export function useAddJourney() {
  return useAppMutation<AddJourneyResult, AddJourneyVariables>({
    mutationFn: async ({ journey, checklist }) => {
      const created = await createJourney(journey);
      try {
        await startJourneyChecklist(created.id, checklist);
        return { journey: created, checklistError: null };
      } catch (error) {
        // Not rethrown (the journey is real; an error would invite a
        // duplicate), but never swallowed: the reason goes in the warning.
        return { journey: created, checklistError: getApiErrorMessage(error) };
      }
    },
    errorTitle: "Couldn't add journey",
    invalidateKeys: [
      journeyQueryKeys.lists(),
      checklistQueryKeys.lists(),
      awaitingChecklistKey(),
    ],
    onSuccess: ({ checklistError }) => {
      notifications.show(
        checklistError
          ? {
              color: "yellow",
              title: "Journey added — checklist not set up",
              message: `${checklistError} Choose its checklist again from the journey.`,
            }
          : { color: "green", title: "Success", message: "Journey added." },
      );
    },
  });
}

export interface SetUpChecklistVariables {
  /** Sent only when the journey had no destination and one was just chosen. */
  country?: string;
  checklist: ChecklistStart;
}

/**
 * Gives an existing journey its checklist — and, when it had no destination
 * yet, the destination first, since the checklist is chosen for a country.
 */
export function useSetUpJourneyChecklist(journeyId: string) {
  const queryClient = useQueryClient();
  const keys = [
    ...invalidateKeysFor(journeyId),
    checklistQueryKeys.lists(),
    awaitingChecklistKey(),
  ];
  return useAppMutation<ChecklistDetail | null, SetUpChecklistVariables>({
    mutationFn: async ({ country, checklist }) => {
      if (country) await updateJourney(journeyId, { target_country: country });
      return startJourneyChecklist(journeyId, checklist);
    },
    successMessage: "Checklist ready.",
    errorTitle: "Couldn't set up the checklist",
    invalidateKeys: keys,
    // The destination may have saved before the checklist step failed —
    // refresh so the journey shows it and the form stops asking for it.
    onError: () => {
      keys.forEach((queryKey) => {
        void queryClient.invalidateQueries({ queryKey });
      });
    },
  });
}
