/**
 * Links into an applicant's workspace (`/admin/applicants/[id]`), with the tab,
 * journey, journey section, expanded offer and activity view it should open on.
 *
 * Imports nothing, so any module can link here without an import cycle. Every
 * cross-module link into the workspace goes through this function.
 */

export type WorkspaceTab = "overview" | "journeys" | "files" | "activity";
export type JourneySection = "worklist" | "offers" | "files" | "history";
export type ActivityView = "notes" | "alerts" | "history";

export interface WorkspaceLinkState {
  tab?: WorkspaceTab;
  journey?: string;
  section?: JourneySection;
  offer?: string;
  view?: ActivityView;
}

export function applicantWorkspaceHref(
  applicantId: string,
  state: WorkspaceLinkState = {},
): string {
  const params = new URLSearchParams();
  if (state.tab && state.tab !== "overview") params.set("tab", state.tab);
  if (state.journey) params.set("journey", state.journey);
  if (state.section) params.set("section", state.section);
  if (state.offer) params.set("offer", state.offer);
  if (state.view) params.set("view", state.view);
  const query = params.toString();
  return `/admin/applicants/${applicantId}${query ? `?${query}` : ""}`;
}

/** A journey inside its applicant's workspace. */
export function journeyWorkspaceHref(
  applicantId: string,
  journeyId: string,
  section?: JourneySection,
): string {
  return applicantWorkspaceHref(applicantId, {
    tab: "journeys",
    journey: journeyId,
    section,
  });
}
