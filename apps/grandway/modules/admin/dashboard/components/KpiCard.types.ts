import type { ComponentType, ReactNode } from "react";

export interface KpiCardProps {
  label: string;
  icon: ComponentType<{ size?: number }>;
  /** Mantine colour name for the icon chip. The chart uses the same hue. */
  color: string;
  /** The page the whole card links to. */
  href: string;
  /** `undefined` while loading or after a failed fetch. */
  value: number | undefined;
  isPending: boolean;
  /** A failed fetch renders `—`, never `0`. */
  isError: boolean;
  /** The line under the figure: one supporting count and what it counts. */
  detail?: { value: number; label: string; color?: string };
  /** The mini chart, bottom right. */
  chart?: ReactNode;
}
