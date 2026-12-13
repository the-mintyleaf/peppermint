import api from "@/lib/api";
import type { DashboardPipeline, DashboardSummary } from "./dashboard.types";

const DASHBOARD = "/api/v1/dashboard";

/**
 * `fiscal_year`/`country` are the one shared, optional filter set every
 * dashboard endpoint accepts (INTEGRATION.md §3). The page reads two of the
 * contract's eight sections — `summary` and `pipeline`; the other six
 * (today/blockers/workload/conversion/outcomes/activity) are documented in
 * `docs/backend/dashboard/` and deliberately not fetched.
 */
export interface DashboardFilterParams {
  fiscal_year?: string;
  country?: string;
}

export async function fetchSummary(
  params: DashboardFilterParams,
): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>(`${DASHBOARD}/summary/`, {
    params,
  });
  return data;
}

export async function fetchPipeline(
  params: DashboardFilterParams,
): Promise<DashboardPipeline> {
  const { data } = await api.get<DashboardPipeline>(`${DASHBOARD}/pipeline/`, {
    params,
  });
  return data;
}
