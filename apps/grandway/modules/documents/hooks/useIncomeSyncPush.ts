"use client";

import { useCallback, type RefObject } from "react";
import { notifications, useMutation } from "@peppermint/ui";

import { documentsApi } from "../documents.api";
import type { Document, DocumentContent } from "../documents.types";
import {
  applyIncomeMaster,
  differsFromIncomeMaster,
  linkedFollowers,
} from "../utils/wodaIncomeSync";

interface PushSummary {
  updated: Document[];
  /** Followers the server won't let anyone edit right now. */
  skipped: Document[];
  failed: Document[];
}

/** "Tax clearance", "Tax clearance and Occupation", "A, B and C". */
function joinLabels(docs: Document[]): string {
  const labels = docs.map((doc) =>
    doc.status === "ready" ? `${doc.label} (ready)` : doc.label,
  );
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
}

function notifyPush({ updated, skipped, failed }: PushSummary) {
  if (failed.length > 0) {
    notifications.show({
      color: "red",
      autoClose: false,
      title: "Annual income saved",
      message: `${joinLabels(failed)} could not be updated. Open ${
        failed.length === 1 ? "it" : "them"
      } and save to bring ${failed.length === 1 ? "it" : "them"} up to date.`,
    });
    return;
  }
  if (skipped.length > 0) {
    notifications.show({
      color: "yellow",
      title: "Annual income saved",
      message: `${
        updated.length > 0 ? `Updated ${joinLabels(updated)}. ` : ""
      }${joinLabels(skipped)} ${
        skipped.length === 1 ? "is" : "are"
      } locked and was not updated.`,
    });
    return;
  }
  if (updated.length > 0) {
    notifications.show({
      color: "green",
      title: "Annual income saved",
      message: `Updated ${joinLabels(updated)}.`,
    });
  }
}

/**
 * After an Annual income letter is saved, writes its shared fields into every
 * letter linked to it (`utils/wodaIncomeSync.ts`). Each follower is merged from
 * its freshest cached content and saved whole, like any content save. One toast
 * reports the outcome; letters already up to date are left alone and not named.
 */
export function useIncomeSyncPush({
  documentsRef,
  writeDocumentToCache,
}: {
  documentsRef: RefObject<Document[]>;
  writeDocumentToCache: (doc: Document) => void;
}) {
  const { mutate } = useMutation({
    mutationFn: async ({
      masterId,
      masterContent,
    }: {
      masterId: string;
      masterContent: DocumentContent;
    }): Promise<PushSummary> => {
      const followers = linkedFollowers(documentsRef.current ?? [], masterId);
      const summary: PushSummary = { updated: [], skipped: [], failed: [] };
      await Promise.all(
        followers.map(async (follower) => {
          if (
            !differsFromIncomeMaster(
              follower.type,
              follower.content,
              masterContent,
            )
          ) {
            return;
          }
          if (!follower.isEditable) {
            summary.skipped.push(follower);
            return;
          }
          try {
            const saved = await documentsApi.update(follower.id, {
              content: applyIncomeMaster(
                follower.type,
                follower.content,
                masterContent,
              ),
            });
            writeDocumentToCache(saved);
            summary.updated.push(follower);
          } catch {
            // Reported in the summary toast, with how to recover.
            summary.failed.push(follower);
          }
        }),
      );
      return summary;
    },
    onSuccess: notifyPush,
  });

  return useCallback(
    (masterId: string, masterContent: DocumentContent) =>
      mutate({ masterId, masterContent }),
    [mutate],
  );
}
