import type { QueryParams } from "@peppermint/admin";
import { getApiError } from "@/lib/authErrorMessages";
// Concrete-file imports of the `checklists` module (never its barrel).
import {
  activateChecklist,
  createChecklist,
  listChecklists,
} from "@/modules/admin/checklists/checklists.api";
import type { ChecklistDetail } from "@/modules/admin/checklists/checklists.types";
import type { ChecklistStart } from "./applicantJourneys.types";

/**
 * Shared `QueryParams` for reading a single journey's checklist(s). Used by the
 * Profile Building "does this journey have a checklist yet?" check
 * (`JourneyStageSwitch.hooks.ts` → `useChecklistPrompt`) and the journey's
 * Checklist panel (`JourneyChecklistPanel`), so they hit the same
 * `checklistQueryKeys.list` cache entry — creating one refreshes the others. A
 * journey has at most one *active* checklist (one per applicant,
 * `docs/backend/checklists/CONCEPT.md`).
 *
 * `status: "active"` is required: the list endpoint includes archived rows by
 * default (`docs/backend/checklists/INTEGRATION.md`), and an archived checklist
 * must count as "none" — the panel would otherwise render it as live (409 on any
 * action) and the stage prompt would stay silent instead of offering a fresh one.
 */
export function journeyChecklistListParams(journeyId: string): QueryParams {
  return {
    page: 1,
    pageSize: 20,
    search: "",
    sort: [],
    filters: { journey: journeyId, status: "active" },
  };
}

/**
 * Gives a journey the checklist its creator chose, explicitly — never by
 * waiting on automatic inheritance. This app writes the free-text
 * `target_country`, not `target_country_ref`, so inheritance does not fire
 * (`docs/backend/CORE_INTEGRATION.md`, 2026-07-24 correction); the choice made
 * in the form is therefore the only checklist the journey gets, with no async
 * gap and no second copy from a default template the operator passed over.
 *
 * A blank list is created as a draft, so it is activated straight away — every
 * per-journey read filters `status=active`, and an unactivated one would be
 * invisible. `CHECKLISTS_TEMPLATE_ALREADY_APPLIED` means the journey already
 * holds a live copy of that list, which is the outcome asked for.
 */
export async function startJourneyChecklist(
  journeyId: string,
  start: ChecklistStart,
): Promise<ChecklistDetail | null> {
  if (start.kind === "later") return null;
  if (start.kind === "template") {
    try {
      return await createChecklist({
        journey: journeyId,
        template: start.templateId,
      });
    } catch (error) {
      if (getApiError(error).code === "CHECKLISTS_TEMPLATE_ALREADY_APPLIED") {
        return null;
      }
      throw error;
    }
  }
  // Create-then-activate is two requests: if an earlier activation failed, the
  // draft it left is invisible to every `status=active` read, so a retry would
  // create a second one. Reuse that draft instead.
  const drafts = await listChecklists({
    page: 1,
    pageSize: 1,
    search: "",
    sort: [],
    filters: { journey: journeyId, status: "draft" },
  });
  const created =
    drafts.data[0] ??
    (await createChecklist({ journey: journeyId, title: start.title }));
  return created.status === "draft"
    ? await activateChecklist(created.id)
    : created;
}
