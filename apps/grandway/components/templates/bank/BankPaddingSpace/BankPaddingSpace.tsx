"use client";

import { PageGap } from "@/components/templates/PageGap";

interface BankPaddingSpaceProps {
  position: "top" | "bottom";
}

/** A bank page's header or footer gap — the shared `PageGap`, letterhead defaults. */
export function BankPaddingSpace({ position }: BankPaddingSpaceProps) {
  return <PageGap position={position} />;
}
