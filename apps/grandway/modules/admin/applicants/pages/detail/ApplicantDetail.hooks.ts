"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type {
  ActivityView,
  JourneySection,
  WorkspaceLinkState,
  WorkspaceTab,
} from "@/lib/applicantLinks";
import { useJourneyList } from "@/modules/admin/applicant-journeys/applicantJourneys.hooks";
import { applicantJourneysListParams } from "@/modules/admin/applicant-journeys/applicantJourneys.params";
import type { FileOwnerRef } from "@/modules/admin/uploaded-files/uploadedFiles.types";

const TABS: readonly WorkspaceTab[] = [
  "overview",
  "journeys",
  "files",
  "activity",
];
const SECTIONS: readonly JourneySection[] = [
  "worklist",
  "offers",
  "files",
  "history",
];
const VIEWS: readonly ActivityView[] = ["notes", "alerts", "history"];

function pick<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export interface WorkspaceUrlState {
  tab: WorkspaceTab;
  journeyId: string | null;
  section: JourneySection;
  offerId: string | null;
  view: ActivityView;
  /** Merge a change into the URL (`router.replace`, so Back leaves the page). */
  set: (change: WorkspaceLinkState) => void;
}

/**
 * The workspace's open tab, journey, journey section, expanded offer and
 * activity view, all held in the URL so a link, a reload or Back lands on the
 * same place. Unknown values fall back to the defaults.
 *
 * Changing `tab` drops the other keys; changing `journey` drops `offer`;
 * setting `offer` implies the Offers section.
 */
export function useWorkspaceUrlState(): WorkspaceUrlState {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const tab = pick(params.get("tab"), TABS, "overview");
  const offerId = tab === "journeys" ? params.get("offer") : null;
  const section = offerId
    ? "offers"
    : pick(params.get("section"), SECTIONS, "worklist");

  const set = useCallback(
    (change: WorkspaceLinkState) => {
      // The live URL, not the render's params: a mutation's onSuccess may call
      // this after the operator has moved to another tab or section.
      const next = new URLSearchParams(
        typeof window === "undefined"
          ? params.toString()
          : window.location.search,
      );
      const write = (key: string, value: string | undefined) => {
        if (value) next.set(key, value);
        else next.delete(key);
      };
      if (change.tab !== undefined) {
        for (const key of ["journey", "section", "offer", "view"]) {
          next.delete(key);
        }
        write("tab", change.tab === "overview" ? undefined : change.tab);
      }
      if (change.journey !== undefined) {
        write("journey", change.journey);
        next.delete("offer");
      }
      if (change.section !== undefined) {
        write("section", change.section);
        if (change.section !== "offers") next.delete("offer");
      }
      if ("offer" in change) {
        write("offer", change.offer);
        if (change.offer) next.set("section", "offers");
      }
      if (change.view !== undefined) write("view", change.view);
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );

  return {
    tab,
    journeyId: tab === "journeys" ? params.get("journey") : null,
    section,
    offerId,
    view: pick(params.get("view"), VIEWS, "notes"),
    set,
  };
}

type JourneyOwnerSource = {
  id: string;
  target_country: string;
  target_institution_name: string;
  preferred_intake: string;
};
type OfferOwnerSource = {
  id: string;
  institution_name: string;
  program_title: string;
};

/**
 * One file owner per journey, labelled by destination plus the institution or
 * intake, so two journeys to one country can be told apart.
 */
export function journeyFileOwners(
  journeys: JourneyOwnerSource[],
): FileOwnerRef[] {
  return journeys.map((journey) => {
    const extra = journey.target_institution_name || journey.preferred_intake;
    return {
      key: `journey:${journey.id}`,
      scope: { journey: journey.id },
      label: `${journey.target_country || "Undecided"} journey${extra ? ` · ${extra}` : ""}`,
    };
  });
}

/** One file owner per offer, labelled by institution and program. */
export function offerFileOwners(offers: OfferOwnerSource[]): FileOwnerRef[] {
  return offers.map((offer) => ({
    key: `offer:${offer.id}`,
    scope: { offer: offer.id },
    label: `Offer: ${offer.institution_name || "Unnamed"}${offer.program_title ? ` · ${offer.program_title}` : ""}`,
  }));
}

/**
 * Every owner of this applicant's files: the applicant, each journey (from the
 * shared journeys list) and each offer. Owners appear as their lists load.
 */
export function useWorkspaceFileOwners(
  applicantId: string,
  offers: OfferOwnerSource[] | undefined,
): FileOwnerRef[] {
  const journeys = useJourneyList(applicantJourneysListParams(applicantId));
  const journeyRows = journeys.data?.data;
  return useMemo(
    () => [
      {
        key: `applicant:${applicantId}`,
        scope: { applicant: applicantId },
        label: "This applicant",
      },
      ...journeyFileOwners(journeyRows ?? []),
      ...offerFileOwners(offers ?? []),
    ],
    [applicantId, journeyRows, offers],
  );
}
