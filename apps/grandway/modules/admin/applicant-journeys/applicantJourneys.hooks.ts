"use client";

import { notifications, useQuery } from "@peppermint/ui";
import { useAppMutation } from "@peppermint/admin";
import type { QueryParams } from "@peppermint/admin";
// Concrete-file imports of the `checklists` module (never its barrel). In the
// journey context the backend `checklist` is surfaced as the journey's
// "worklist" (its items are the checklist that comes from it), so creation is
// wrapped with journey-facing copy rather than checklists' own "Checklist
// created." (`useCreateJourneyWorklist` below).
import {
  activateChecklist,
  createChecklist,
} from "@/modules/admin/checklists/checklists.api";
import { checklistQueryKeys } from "@/modules/admin/checklists/checklists.queryKeys";
import type {
  ChecklistDetail,
  CreateChecklistPayload,
} from "@/modules/admin/checklists/checklists.types";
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
 * Create a journey's worklist. Same backend entity as a `checklist`, but the
 * journey UI speaks of a "worklist" linked to the journey — its items are the
 * checklist that comes from it — so this wraps `createChecklist` with
 * journey-facing copy instead of reusing checklists' own "Checklist created."
 */
export function useCreateJourneyWorklist() {
  return useAppMutation<ChecklistDetail, CreateChecklistPayload>({
    // Create, then activate. `POST /checklists/` with a `title` and no
    // `template` starts the checklist as a **draft** (`API.md` §2.2), and every
    // per-journey read filters `status=active` — so a bare create reported
    // success and then showed nothing, because the new worklist was invisible
    // to the query that was meant to display it. Activation is the documented
    // second half of the blank-checklist path (`API.md` §2.5: "this only ever
    // applies to a blank checklist"), so the button now delivers what it
    // promises: a usable worklist.
    mutationFn: async (body) => {
      const created = await createChecklist(body);
      return created.status === "draft"
        ? await activateChecklist(created.id)
        : created;
    },
    successMessage: "Worklist created for this journey.",
    errorTitle: "Couldn't create worklist",
    invalidateKeys: [checklistQueryKeys.lists()],
  });
}

/**
 * Plain stage change — no worklist side effect. Moving to Profile Building used
 * to silently create a blank worklist titled "Profile Building", which took the
 * template choice away from the person making the move. The stage switch now
 * asks instead: it checks for an existing worklist and, when there is none,
 * opens the create form (`JourneyStageSwitch.hooks.ts` →
 * `useWorklistPrompt`), so the template-vs-blank decision stays with staff.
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
 * Not used by this module's own `JourneyWorklist` — its `ModalTableShell`
 * calls `createJourney`/`updateJourney` directly (the shell owns its own
 * create/edit mutation + notification, same pattern `LeadManagementBoard`
 * uses). Used by the workspace `JourneysTab`'s own "New journey" affordance,
 * which opens a plain `Modal` outside any table shell.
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
  /** The journey exists but its checklist could not be started — offer it again from the journey. */
  checklistFailed: boolean;
}

/**
 * The guided "Add journey": create the journey, then start the checklist the
 * operator picked for it, as one action. The two requests are not atomic, so a
 * failed second step is *not* thrown — the journey is real, and an error toast
 * would invite a retry that creates a duplicate. It comes back as
 * `checklistFailed` instead, with a warning that points at the journey, whose
 * Checklist panel offers the same choice again.
 */
export function useAddJourney() {
  return useAppMutation<AddJourneyResult, AddJourneyVariables>({
    mutationFn: async ({ journey, checklist }) => {
      const created = await createJourney(journey);
      try {
        await startJourneyChecklist(created.id, checklist);
        return { journey: created, checklistFailed: false };
      } catch {
        return { journey: created, checklistFailed: true };
      }
    },
    errorTitle: "Couldn't add journey",
    invalidateKeys: [journeyQueryKeys.lists(), checklistQueryKeys.lists()],
    onSuccess: ({ checklistFailed }) => {
      notifications.show(
        checklistFailed
          ? {
              color: "yellow",
              title: "Journey added — checklist not set up",
              message: "Choose its checklist again from the journey.",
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
  return useAppMutation<ChecklistDetail | null, SetUpChecklistVariables>({
    mutationFn: async ({ country, checklist }) => {
      if (country) await updateJourney(journeyId, { target_country: country });
      return startJourneyChecklist(journeyId, checklist);
    },
    successMessage: "Checklist ready.",
    errorTitle: "Couldn't set up the checklist",
    invalidateKeys: [
      ...invalidateKeysFor(journeyId),
      checklistQueryKeys.lists(),
    ],
  });
}
