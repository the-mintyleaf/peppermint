# Applicants Module — AI Navigation Map

## Purpose

The permanent record of a person the consultancy works with: identity (incl.
citizenship / national ID numbers), contact, addresses, passport, family, emergency
contacts, education, language tests, an optional assignee, and notes. Study plans are
**not** here — those are journeys (`applicant-journeys`). Backend base path
`/api/v1/applicants/`. Contract: `apps/grandway/docs/backend/applicants/`
(INTEGRATION.md v1.5.0, 2026-10-29).

## Module type

MultiPageModule — `pages/{list,new,detail,edit}`.

## Route

| Route                         | Export                  | Gate                                  |
| ----------------------------- | ----------------------- | ------------------------------------- |
| `/admin/applicants`           | `ModuleApplicantsList`  | `RequireLeadAccess`                   |
| `/admin/applicants/new`       | `ModuleApplicantCreate` | + `RequireCapability applicantCreate` |
| `/admin/applicants/[id]`      | `ModuleApplicantDetail` | `RequireLeadAccess`                   |
| `/admin/applicants/[id]/edit` | `ModuleApplicantEdit`   | + `RequireCapability applicantEdit`   |

## Entry files

- `applicants.{types,api,queryKeys,hooks,labels}.ts` — data layer. `createResourceApi`
  for the resource + `status`/`restore`/`assign` actions; notes, history and the
  assignee list are hand-rolled (nested paths).
- `applicants.access.ts` — `useApplicantAuthority()`: assign-anyone / assign-self /
  restore / archive / moderate-notes, **derived from `config/access` capabilities**
  (never `authority_type`). Swap the derivations here if `config/access` grows
  dedicated capabilities.
- `applicants.lifecycle.ts` — `useApplicantLifecycleActions(applicant)`: the Archive
  (soft delete) and Restore confirms, shared by the status switch, the row menu and
  the detail page's archived banner.
- `form/ApplicantForm.tsx` (+ `.schemas.ts`, `.utils.ts`, `.types.ts`, `.hooks.ts`,
  `education.utils.ts`) — short create (step 1) / 5-step edit form.
- `pages/detail/ApplicantDetail.tsx` — the **applicant profile / workspace** (profile
  header + 4 tabs of cards on a tinted page, `ApplicantDetail.module.css`).
  `ApplicantDetail.hooks.ts` = URL state + file owners; `ApplicantDetail.nextActions.ts`
  = next-action rules.
- `@/lib/applicantLinks.ts` (app lib, not this module) — `applicantWorkspaceHref` /
  `journeyWorkspaceHref` + the `WorkspaceTab`/`JourneySection`/`ActivityView` types.
  Imports nothing, so any module can link into the workspace cycle-free.
- `photograph/` — the portrait (an `uploaded_files` row). Cross-module consumers import
  this sub-barrel, never the module `index.ts` (cycle — see app AI.md).

## Common edit targets

| Task                              | File                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| Form steps / field order          | `form/ApplicantForm.schemas.ts` (`STEPS`, `STEP_FIELDS`, validation)                              |
| Which steps create vs edit shows  | `form/ApplicantForm.schemas.ts` (`applicantFormStepConfig`)                                       |
| Error → step navigation           | `form/ApplicantForm.hooks.ts`, `stepsWithErrors` in `.utils.ts`                                   |
| Payload / prefill / server errors | `form/ApplicantForm.utils.ts`                                                                     |
| Education editor                  | `form/components/EducationsField/` (+ `components/EducationRow/`)                                 |
| Identity numbers inputs           | `form/components/IdentityNumbersSection.tsx`                                                      |
| Status / Archive / Restore        | `pages/list/components/ApplicantStatusSwitch/`, `applicants.lifecycle.ts`                         |
| Assign / Take / Release           | `pages/detail/components/ApplicantAssigneeControl/`                                               |
| List columns / assignee filter    | `pages/list/applicants.columns.tsx`, `pages/list/ApplicantsList.tsx`                              |
| List-row follow-ups drawer        | `pages/list/components/OpenRemindersButton/` (+ `.hooks.ts`)                                      |
| List-row "Journey" drawer         | `pages/list/components/OpenJourneysButton/` → applicant-journeys `_shared/ApplicantJourneyDrawer` |
| Workspace tabs                    | `pages/detail/ApplicantDetail.tsx` (`getWorkspaceTabs`)                                           |
| Profile header / quick actions    | `pages/detail/components/WorkspaceHeader/` (handlers wired in `ApplicantDetail.tsx`)              |
| Overview fact cards               | `pages/detail/components/ApplicantFactCards/` (personal, contact, identity documents, record)     |
| Family / emergency contact cards  | `pages/detail/components/ApplicantPeopleCards/`                                                   |
| Education / language test cards   | `pages/detail/components/ApplicantEducationPanel/`                                                |
| URL keys (`?tab/journey/…`)       | `pages/detail/ApplicantDetail.hooks.ts` (`useWorkspaceUrlState`), `@/lib/applicantLinks`          |
| Next-action rules / order         | `pages/detail/ApplicantDetail.nextActions.ts` (`deriveNextActions`)                               |
| Needs-attention list / top button | `pages/detail/components/ApplicantAttentionList/`                                                 |
| Overview grid (follow-ups, photo) | `pages/detail/components/OverviewTab/`                                                            |
| Journey rail / pane / modals      | `pages/detail/components/JourneysTab/` (`components/{JourneyRail,JourneyPane,JourneyModals}/`)    |
| Files tab (owner switch, review)  | `pages/detail/components/FilesTab/`, owners in `ApplicantDetail.hooks.ts`                         |
| Notes / Activity / Alerts cards   | `pages/detail/components/ActivityTab/` (+ `ApplicantNotesPanel/`, `ApplicantHistoryPanel.tsx`)    |

## Form (short create, 5-step edit)

Identity & Contact → Addresses → **Documents** (citizenship no. + issue district,
national ID, passport) → **Education & Tests** (`EducationsField` +
`@/components/academic` `LanguageTestsField path="language_tests"`) → Family &
Emergency Contacts (family rows carry `citizenship_no`; relationships include
grandfather/grandmother). Only full name + one contact number are required.

- **`applicantFormStepConfig(mode)`** returns `{ steps, validation, stepFields }`,
  always sliced together (`FormWrapper` counts steps from `stepFields` and validates
  every schema on Submit). **Create = step 1 only** (no stepper, `allowStepJump="never"`);
  **edit = all 5, `allowStepJump="always"`**. Create seeds one empty primary mobile row.
- Step 1 order: full name → contact numbers → email → DOB/gender/nationality row.
- `submitLabel` (FormShell, last step): "Create applicant" / "Save changes".
- `ApplicantForm.hooks.ts`: `useServerErrorBridge` (refused save → fields + step) and
  `useRevealStepErrors` (a Submit that fails on a step jumped past moves to that step;
  never on a pure clearing, never while the visible step has its own error). Both take
  the shown `stepFields`, so an error never names a step create doesn't show.
- `educations` / `language_tests` replace wholesale and **resending a carried-over
  record drops its `source_lead_id`** — `toApplicantPayload` sends each list only
  when it changed (compared as payloads against the mount snapshot). Do not make it
  always send them.
- Server field errors: pages' `onSubmit` **rejects** on a failed save; `ApplicantForm`
  catches it and `applyServerErrors` maps `details.fields`
  (`educations[i].field`, via academic's `applyApiFieldErrors`) and DRF-style
  `details` onto fields (`addresses[i]` → the i-th non-blank address section), then
  jumps to the first step with an error. The mutation's toast is the only
  notification.
- **The edit page seeds only from a fresh fetch** (`useApplicantDetail(id, { fresh:
true })`, waits for `isFetchedAfterMount`): the form freezes `initial` and lists
  replace wholesale, so a stale cache could delete a colleague's newer record.
- Decimal / year inputs use academic's `DraftNumberInput` (keeps "3." while typing);
  never feed a parsed number straight back into a controlled `NumberInput`.

## Detail page = the applicant workspace

- `ModuleHeader` is the breadcrumb only. Archived → `ArchivedBanner` (Restore for Admins).
- `WorkspaceHeader` (the profile header, above every tab): 72px photo, name,
  `ApplicantStatusSwitch`, phone and email as `tel:`/`mailto:` links with copy buttons,
  `ApplicantAssigneeControl`, added date, "From a lead" link. Right: **Open documents**
  (`caps.documents`), **Edit applicant** (`caps.applicantEdit`), ⋯ menu (Archive /
  Restore, from `useApplicantLifecycleActions`). Quick actions row: `NextActionButton`
  (the one filled button), **Add note** (opens Notes & activity and focuses the note
  box; hidden while archived), **Add follow-up** (`ReminderFormModal`, `caps.reminders`),
  **New journey** (`NewJourneyModal`).
- Tabs (`ProfileTabs` in controlled mode; the strip is sticky and shares the header
  surface, the panels sit on the tinted page): **Overview** · **Journeys** (count) ·
  **Files & documents** (just "Files" without `caps.documents`) · **Notes & activity**.
- Every block in a tab is a card: `ProfileSectionCard` (titled) or `ProfileCard`
  (wrapping a shared panel that brings its own `ProfilePanelHeader`).

**URL state** — `useWorkspaceUrlState()`: `?tab` (`overview` default, omitted) ·
`journey` · `section` (`worklist|offers|files|history`) · `offer` · `view`
(`notes|alerts|history`); unknown values fall back. `set()` merges into the live URL with
`router.replace`. Changing `tab` drops the other keys, changing `journey` drops `offer`,
setting `offer` implies `section=offers`.

**Next actions** — `deriveNextActions(inputs)` is **pure**; order: reminders due (max 3
rows + "n more reminders due") → issued offers awaiting a decision (overdue first) → open journeys
with no destination → no worklist → outstanding required items → "Add the first
journey" → files to verify (Admin `fileReview` only). Archived → none. A source still
loading or failed (`null`) contributes nothing — failures are named
(`failedSources`) and >50 journeys sets `partialNote`. `useApplicantNextActions` reads
the same cache keys the tabs do. Targets: `link` (URL state) · `follow-ups` (Overview,
scrolls to `FOLLOW_UPS_ANCHOR`) · `new-journey` (opens `NewJourneyModal` → `AddJourneyForm`).

| Tab           | What it holds                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OverviewTab` | 8/4 card grid (stacks below `lg`). Wide column: `ApplicantAttentionList` → follow-ups (`RecordRemindersPanel`, `caps.reminders`) → Education, Language tests, Family members, Emergency contacts (2-up). Narrow column: Personal details (+ photo control for Admin: `ApplicantPhotoField mode="immediate"`, not while archived), Contact, Identity documents (passport + citizenship / national ID), Record |
| `JourneysTab` | `JourneyRail` (open first, ended below a divider, search from 7) + `JourneyPane` (stage switch, Record offer, folded `JourneySummary` ("Journey details", opens to every fact) with Edit, lifecycle note, section switch Checklist/Offers/Files/History) + `JourneyModals` (`NewJourneyModal` = guided `AddJourneyForm`, `EditJourneyModal`) + offers' `RecordOfferDrawer` / `JourneyOffersPanel`            |
| `FilesTab`    | Admin review strip (pending files across owners, Verify) · owner switch (segmented for ≤3 owners and no offers, else select; labels carry institution/intake or program) → one `FilesPanel` · `ApplicantDocumentsPanel` (`caps.documents`)                                                                                                                                                                   |
| `ActivityTab` | 7/5 card grid, everything visible at once: Notes (`ApplicantNotesPanel` → shared `NotesPanel`: always-open note box, All/General/Visit filter, feed) beside Activity (`ApplicantHistoryPanel` → `HistoryTimeline`, first 10 then "Show all") and alerts (`ApplicantAlertsPanel`). `?view=alerts\|history` scrolls to that card                                                                               |

- **Journey pick**: `?journey=` else the most recently updated open journey. One outside
  the loaded page is fetched by id; **one belonging to another applicant
  `router.replace`s to that applicant's workspace**; a missing one shows a notice over
  the default pick.
- **File owners** (`useWorkspaceFileOwners`): the applicant + each journey + each offer.
  The cross-owner fan-out (`useApplicantFiles`) runs only on the Files tab or for an
  Admin (`fileReview`, for the review count).
- Shared list params: `applicantJourneysListParams` (applicant-journeys),
  `applicantWorklistListParams` (checklists), `useApplicantOffers` (offers) — one cache
  entry each across rail, next actions and files.

## State ownership

Server state in React Query; the workspace's open tab/journey/section/offer/view in the
URL (`useWorkspaceUrlState`); modal/drawer open flags in `useState`. Keys:
`applicantsQueryKeys`; `applicantHistoryKey(id)` and `applicantNotesKey(id)` are both
under `detail(id)`, so a detail invalidation refreshes them. `assignableStaffKey` = the
Admin picker list (every page of `/auth/users/`, active only; invalidated on
`APPLICANTS_ASSIGNEE_INVALID`).

## Access rules (this app)

- Applicant **record** (create / edit / status / archive / restore) — Admin only.
- **Assignment** — routing only, never access. Admin: picker (Me + Lead Managers from
  `GET /auth/users/`) + Clear. Lead Manager: Take (unassigned) / Release (own); a file
  held by someone else is a plain fact. Archived → frozen for everyone.
- **Notes** — Admin and Lead Manager write; author or Admin edits/deletes
  (`NotesPanel isAdmin={moderateNotes}`); read-only while archived.

## Do not do

- Do not offer `archived` as a plain status pick or any move out of `archived`
  through `POST /status/` (409) — Archive has its own confirm; Restore is
  `POST /restore/`.
- Do not show an assignment or restore lever to someone the backend will refuse.
- Do not render `changes.assigned_to` UUIDs in History (`withoutAssigneeIds`).
- Do not read `authority_type` here — extend `applicants.access.ts` from capabilities.
- Do not import the module barrel from another module (cycle) — use concrete files.
- Do not hand-build `/admin/applicants/<id>?tab=…` URLs — link into the workspace only
  through `applicantWorkspaceHref` / `journeyWorkspaceHref` (`@/lib/applicantLinks`).
- Do not add a Reminders tab back — follow-ups live on Overview (and the list drawer).
- Do not put the Notes / Alerts / History switch back, or a second filled button in the
  header: the next action is the page's one filled button, quick actions are `light`.
- Do not add a tab or URL value in one place only: the types live in
  `@/lib/applicantLinks`, the allow-lists (`TABS`/`SECTIONS`/`VIEWS`) in
  `ApplicantDetail.hooks.ts`.
- Do not make the list drawer close on Mantine's Escape (`closeOnEscape` stays off;
  `useEscapeUnlessNested` keeps a half-typed reminder from being discarded).
- Do not slice `steps` without `validation`/`stepFields` — use `applicantFormStepConfig`.

## Known gaps (contract §9)

- No assignee picker endpoint: an Admin's list (`/auth/users/`) has Lead Managers only;
  a fellow Admin assigns a file to themselves with "Me". Said in one line in the menu.
- Identity numbers are not format-checked or searchable.
