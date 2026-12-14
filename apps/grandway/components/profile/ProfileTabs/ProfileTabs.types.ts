import type { ReactNode } from "react";

export interface ProfileTab {
  /** Stable tab key. */
  value: string;
  label: string;
  /** Optional count shown as a badge on the tab (e.g. journeys 3). */
  count?: number;
  panel: ReactNode;
}

export interface ProfileTabsProps {
  tabs: ProfileTab[];
  /** Defaults to the first tab's value. Ignored when `value` is given. */
  defaultValue?: string;
  /** Controlled mode: the open tab (e.g. read from the URL). */
  value?: string;
  /** Called with the tab the user picked; pair it with `value`. */
  onChange?: (value: string) => void;
  /**
   * Class hooks for a host that frames the strip and the panels differently
   * (a profile page keeps the strip on the header surface and lets the panels
   * sit on a tinted page).
   */
  classNames?: { list?: string; panel?: string };
}
