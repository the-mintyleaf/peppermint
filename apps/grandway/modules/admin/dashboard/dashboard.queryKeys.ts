import { createQueryKeys } from "@peppermint/admin";

/**
 * One resource root, one key builder per section — the sections are independent
 * requests with independent cache lifetimes (INTEGRATION.md §3 "No
 * cross-section consistency guarantee"), so invalidating one never touches the
 * other.
 */
const dashboardBase = createQueryKeys("dashboard");

/** Every key carries the filter set, so a filter change is a cache miss, not stale data. */
type FilterParams = { fiscal_year?: string; country?: string };

export const dashboardQueryKeys = {
  summary: (params: FilterParams) =>
    [...dashboardBase.detail("summary"), params] as const,
  pipeline: (params: FilterParams) =>
    [...dashboardBase.detail("pipeline"), params] as const,
};
