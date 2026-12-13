import type { DashboardFilters } from "../dashboard.types";

/** Props of every card that reads a filtered endpoint. */
export interface DashboardSectionProps {
  filters: DashboardFilters;
}
