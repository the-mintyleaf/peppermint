"use client";

import { useEffect, useRef } from "react";

/**
 * Escape closes the drawer only when the drawer itself is the top surface.
 *
 * Mantine gives every open modal and drawer its own window-level Escape
 * listener, so with the reminder form open over the drawer one key press
 * closes both. Because the panel unmounts with the drawer, that would throw
 * away a half-typed reminder without its "Discard?" confirm. The drawer's own
 * `closeOnEscape` is therefore off, and this listener closes it only when the
 * key press came from inside the drawer's dialog, or from no dialog at all.
 * A press inside the reminder form, its date picker or a confirm (each a
 * separate dialog portalled to the body) leaves the drawer open.
 *
 * Returns the ref to put on an element inside the drawer's content.
 */
export function useEscapeUnlessNested(opened: boolean, onClose: () => void) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opened) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      // A control that used the key itself (an open select or date dropdown
      // closing) keeps the drawer open.
      if (event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[aria-expanded="true"]')) return;
      const dialog = target?.closest('[role="dialog"]');
      const content = contentRef.current;
      if (dialog && !(content && dialog.contains(content))) return;
      onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [opened, onClose]);

  return contentRef;
}
