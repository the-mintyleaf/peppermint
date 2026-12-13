import type { ReactNode } from "react";

export interface DashboardGreetingProps {
  /** `dataUpdatedAt` of the headline request. `0` = nothing has landed yet. */
  fetchedAt: number;
  /** Filters, refresh and the page's primary action. */
  controls: ReactNode;
}
