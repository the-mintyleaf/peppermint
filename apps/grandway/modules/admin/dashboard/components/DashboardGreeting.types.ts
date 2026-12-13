import type { ReactNode } from "react";

export interface DashboardGreetingProps {
  /** `dataUpdatedAt` of the headline request. `0` = nothing has landed yet. */
  fetchedAt: number;
  /** The headline request failed and nothing has landed yet. */
  isError: boolean;
  /** Filters, refresh and the page's primary action. */
  controls: ReactNode;
}
