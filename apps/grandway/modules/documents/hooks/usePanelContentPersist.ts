"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/authErrorMessages";
import { useDocumentEditor } from "../context";
import type {
  DocumentConfigBarProps,
  DocumentContent,
} from "../documents.types";

const PERSIST_DEBOUNCE_MS = 400;

interface UsePanelContentPersistOptions<TChange extends object> {
  document: DocumentConfigBarProps["document"];
  onUpdate: DocumentConfigBarProps["onUpdate"];
  onPersist: DocumentConfigBarProps["onPersist"];
  disabled?: boolean;
  /** `content` with the panel's change written in; nothing else touched. */
  apply: (content: DocumentContent, change: TChange) => DocumentContent;
  /** `current` with only the panel's keys put back as they were in `saved`. */
  restore: (
    current: DocumentContent,
    saved: DocumentContent,
  ) => DocumentContent;
}

interface PanelContentPersist<TChange extends object> {
  /** Preview `change` at once and save it after a short pause. */
  change: (change: TChange) => void;
  /** Why the last save was refused, or `null`. */
  refusal: string | null;
  /** True when the panel may not change anything (reader, history, archived). */
  locked: boolean;
}

/**
 * The save cycle of a Customizations control that writes a few keys of `content`.
 * Same rules as `WodaConfigBar`, which this mirrors:
 *
 * - every change previews at once (`onUpdate`) and is saved after a pause
 *   (`onPersist`), merged onto the freshest content: `content` is PATCHed whole;
 * - a change still waiting when the control unmounts (panel closed, document
 *   switched) is saved then, to the document it was made on;
 * - a refused save puts only this control's keys back to the newest saved values
 *   and reports why, so preview and print never show a choice the server did
 *   not keep;
 * - an older save's outcome never undoes a newer one.
 */
export function usePanelContentPersist<TChange extends object>({
  document: doc,
  onUpdate,
  onPersist,
  disabled,
  apply,
  restore,
}: UsePanelContentPersistOptions<TChange>): PanelContentPersist<TChange> {
  const { isActiveDocumentEditable, markUnsavedChanges } = useDocumentEditor();
  const locked = Boolean(disabled) || !isActiveDocumentEditable;

  // Latest values, read at flush time (not during render).
  const contentRef = useRef(doc.content);
  const onPersistRef = useRef(onPersist);
  const onUpdateRef = useRef(onUpdate);
  const docIdRef = useRef(doc.id);
  const applyRef = useRef(apply);
  const restoreRef = useRef(restore);
  // eslint-disable-next-line react-hooks/refs
  contentRef.current = doc.content;
  // eslint-disable-next-line react-hooks/refs
  onPersistRef.current = onPersist;
  // eslint-disable-next-line react-hooks/refs
  onUpdateRef.current = onUpdate;
  // eslint-disable-next-line react-hooks/refs
  docIdRef.current = doc.id;
  // eslint-disable-next-line react-hooks/refs
  applyRef.current = apply;
  // eslint-disable-next-line react-hooks/refs
  restoreRef.current = restore;

  const pendingRef = useRef<TChange | null>(null);
  // The newest content the server is known to hold for this panel's keys: what a
  // refused save restores from. Starts as the document as opened; moves forward
  // only on a confirmed save, and only to a newer one than it already has.
  const confirmedRef = useRef(doc.content);
  const confirmedSeqRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveSeqRef = useRef(0);
  const [refusal, setRefusal] = useState<string | null>(null);

  const withPending = useCallback((content: DocumentContent) => {
    const pending = pendingRef.current;
    return pending ? applyRef.current(content, pending) : content;
  }, []);

  const persistNow = useCallback(() => {
    const change = pendingRef.current;
    if (!change) return;
    pendingRef.current = null;
    const savedFor = docIdRef.current;
    const seq = ++saveSeqRef.current;
    const sent = applyRef.current(contentRef.current, change);
    const saving = onPersistRef.current?.(sent);
    if (!(saving instanceof Promise)) return;
    saving.then(
      () => {
        setRefusal(null);
        if (seq > confirmedSeqRef.current) {
          confirmedSeqRef.current = seq;
          confirmedRef.current = sent;
        }
        // The reply rewrites the cache with what was sent; put back anything
        // changed while the save was in flight.
        if (docIdRef.current === savedFor && pendingRef.current) {
          onUpdateRef.current(withPending(contentRef.current));
        }
      },
      (error: unknown) => {
        // Only the newest save's refusal undoes the preview: a later save
        // carries this change too and may have been kept.
        if (docIdRef.current === savedFor && seq === saveSeqRef.current) {
          onUpdateRef.current(
            withPending(
              restoreRef.current(contentRef.current, confirmedRef.current),
            ),
          );
        }
        setRefusal(getApiErrorMessage(error));
      },
    );
  }, [withPending]);

  const schedulePersist = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      persistNow();
    }, PERSIST_DEBOUNCE_MS);
  }, [persistNow]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        persistNow();
      }
    };
  }, [persistNow]);

  const change = useCallback(
    (next: TChange) => {
      if (locked) return;
      markUnsavedChanges();
      const pending = { ...pendingRef.current, ...next } as TChange;
      pendingRef.current = pending;
      // Every unsaved change, not just this one: a slider can fire twice before
      // the cache write re-renders `contentRef`.
      onUpdateRef.current(applyRef.current(contentRef.current, pending));
      schedulePersist();
    },
    [locked, markUnsavedChanges, schedulePersist],
  );

  return { change, refusal, locked };
}
