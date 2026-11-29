"use client";

import { PageGap } from "@/components/templates/PageGap";
import { BANK_PAGE_GAPS } from "@/modules/documents/utils/pageLayout";

interface BankPaddingSpaceProps {
  position: "top" | "bottom";
}

/** A bank page's header or footer gap — the shared `PageGap`, bank defaults. */
export function BankPaddingSpace({ position }: BankPaddingSpaceProps) {
  return <PageGap position={position} defaults={BANK_PAGE_GAPS} />;
}
