# Dashboard Module AI Map

## Purpose

The admin home: one read-only page that says how big the office is, where the
work sits, what needs a person, and who just joined. Every card links to the
page that owns its data — the detail lives there, not here. Owns no data and
writes nothing.

## Module type

`ContainedModule` (reporting page — no table shell, no CRUD, no tabs).

## Route

`/admin`. `app/admin/page.tsx` re-exports `ModuleAdminHome`, which renders the
dashboard when `caps.dashboard` holds (`admin` / `lead_manager`) and
`SuperadminLanding` for `superadmin` (the dashboard API 403s that tier).

## Entry files

- `pages/AdminHome.tsx` → `ModuleAdminHome`: `RequireAuth` + the `caps.dashboard` branch
- `pages/DashboardOverview.tsx`: the whole page; structure only
- `index.ts` exports `ModuleAdminHome`

## Layout (top to bottom)

| Row | Card                                  | Width (lg) | Data                                          | Links to                                                                                                                      |
| --- | ------------------------------------- | ---------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 0   | `DashboardGreeting` + header controls | 12         | `/auth/me/`, `summary` fetch time             | "New applicant" → `/admin/applicants/new`; "New lead" → `/admin/lead-management?new=lead` (the board opens its Add lead form) |
| 1   | `KpiRow` → 4 × `KpiCard`              | 3 each     | `summary.volumes` + `pipeline`                | whole card → leads / applicants / journeys / offers                                                                           |
| 2   | `PipelineCard`                        | 8          | `pipeline` (Leads / Journeys / Offers switch) | header arrow follows the open view                                                                                            |
| 2   | `DestinationsCard`                    | 4          | one `/applicants/?country=` count per country | header arrow → `/admin/applicants`                                                                                            |
| 3   | `AttentionCard`                       | 4          | `summary.alerts` (8 rows)                     | each row → the list that owns the alert                                                                                       |
| 3   | `FollowUpsCard`                       | 8          | `/reminders/` (three due windows)             | each row → its applicant, or the client list                                                                                  |
| 4   | `RecentApplicantsCard`                | 12         | first page of `/applicants/`                  | name → applicant; header arrow → the list                                                                                     |

All destinations are in `dashboard.links.ts`. They are always a module's plain
list — never a `?status=` seed, because the table shells let `forceFilters` win
over a column filter and a seeded filter would lock the control.

## Data layer

| File                     | Carries                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `dashboard.types.ts`     | `DashboardSummary`, `DashboardPipeline`, `DashboardFilters`                                                                              |
| `dashboard.api.ts`       | `fetchSummary`, `fetchPipeline`                                                                                                          |
| `dashboard.queryKeys.ts` | `dashboardQueryKeys.{summary,pipeline}`                                                                                                  |
| `dashboard.hooks.ts`     | `useDashboardSummary`, `useDashboardPipeline`, `useApplicantsByCountry`, `useRecentApplicants`, `useDueReminders`, `useDashboardFilters` |
| `dashboard.links.ts`     | `DASHBOARD_LINKS` — every page a card links to                                                                                           |
| `dashboard.tone.ts`      | `toneForAlert(value, band)` + `TONE_COLOR`: an alert's colour is derived from its count (teal at zero)                                   |
| `dashboard.typeScale.ts` | The four type roles                                                                                                                      |
| `dashboard.utils.ts`     | `formatFetchedAt`, `formatSince`                                                                                                         |

The backend contract (`docs/backend/dashboard/`) has eight sections. This page
reads two, `summary` and `pipeline`. The other six (today, blockers, workload,
conversion, outcomes, activity) are not fetched; add their types, fetchers and
keys back only when a card needs them.

## Components (`components/`, flat)

| Component                 | Role                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `DashboardCard`           | Shell for every large card: title, subtitle, optional view switch, optional arrow link                                   |
| `KpiCard`                 | One headline figure; the whole card is an `<a>`                                                                          |
| `DotMatrix`               | Column chart drawn in dots. Flexible width by default; `dotSize` pins it. Exact figures go in `ariaLabel` / `showValues` |
| `SectionState`            | Shared loading / error / empty chrome                                                                                    |
| `ReminderRowView`         | One follow-up row                                                                                                        |
| `DashboardHeaderControls` | Fiscal year, country, Refresh, "New lead" (`caps.leads`), "New applicant" (only with `caps.applicantCreate`)             |
| `SuperadminLanding`       | The superadmin home                                                                                                      |

## Access

- Both staff tiers get the same page. `AdminHome` decides who reaches it; do not add role checks inside.
- `AttentionCard` draws a row only if the caller holds the capability the **destination page** checks, so no row leads to "Access Forbidden". A `lead_manager` gets stale leads, journeys without a checklist and offers awaiting a reply. Read the gate off the page, not the nav rail (file review: the rail uses `fileReview`, the page uses `documents`).
- `FollowUpsCard` is gated on `caps.reminders` and must stay visible to `lead_manager`: reminder alerts are routed to Admins only, so this card is the only place that tier sees its due follow-ups.

## State ownership

- Server data: React Query, one hook per request, never combined. Each card sits in its own `ModuleErrorBoundary`.
- `fiscal_year` / `country`: URL search params (`useDashboardFilters`).
- The open view of `PipelineCard` and `FollowUpsCard`: local `useState`.

## Do not do

- Do not seed a list link with a filter (see above).
- Do not show a trend, delta or timeline: the backend has no historical data. The KPI detail line and the dot charts are real breakdowns from `pipeline`.
- Do not scale `DestinationsCard` past `MAX_COUNTED`: it costs one request per country.
- Do not add `fiscal_year` / `country` to `useDueReminders`: reminders have no country, and `fiscal_year` on that API means something else.
- Do not let the three reminder windows compute their own boundaries. `nepalToday()` is read once and the dates are sent explicitly, so the windows partition one calendar. Counts come from each window's `meta.count`, never from row length.
- Do not default `FollowUpsCard` to a fixed window. It opens on the first populated one; "Overdue" is usually empty.
- Do not redefine a stage label or colour here. Import it from the module that owns the stage.
- Refresh must invalidate `REFRESH_KEYS`, not just `["dashboard"]`: follow-ups and the applicant reads live under other roots.

## Known limits

- Offers has no volume in `summary`; its KPI total is the sum of `pipeline.offers_by_status`.
- Active applicants appears from `summary` (KPI figure) and inside the status dot chart from `pipeline`. Two requests, so they can differ briefly.
- Destination counts are N independent requests over the first `MAX_COUNTED` catalogue countries.
- Follow-up "overdue" is computed from a Nepal-calendar today in the browser, so near midnight NPT it can briefly disagree with the backend.
