# Documents Module — AI Navigation Map

> **Partial map.** This module is the largest in the app (~40 document types) and
> had no AI map at all. This one covers the editor shell, its state model, the
> template/adapter seam, and the signature seam — the areas verified while
> building signature selection. **The per-document-type forms and templates are
> not yet documented**; read `documentTypeConfig.ts` for the registry and the
> `document-types/<slug>/` folder for a given type.

## Purpose

The full-screen **document editor**: creating, editing, printing and versioning
generated documents (certificates, CVs, bank statements, WODA/LOR/MOI letters)
for an applicant workspace or a standalone document.

**Not** the document list screens — those are `modules/admin/documents`
(`/admin/documents`, `/admin/documents/all`, `ApplicantDocumentsPanel`), a
separate module.

Backend: `/api/v1/documents/` (incl. `prefill/<applicant_id>/`) +
`/api/v1/document-history/`. Contracts: `docs/backend/documents/` (v1.5.0),
`docs/backend/document-history/`.

## Module type

Custom / Not-Contained. No `DataTableShell` or `ModalTableShell`; a bespoke
fixed-position full-screen shell with its own header, toolbar and two sidebars.

Deliberately **outside `app/admin`** — `app/documents/{workspace/[applicantId],
standalone/[documentId]}/page.tsx`, using `layouts/documents` (no AdminShell, no
sidenav). Barrel: `ModuleDocuments = { editor: DocumentEditor }`.

## State model

**There is no zustand here.** `zustand` is a dependency of the app but is used
only inside `@peppermint/*` packages; this app has zero module-level stores. The
editor's store is a React Context.

- `context/DocumentEditorProvider.tsx` — the provider.
- `context/DocumentEditorProvider.types.ts` — the contract. **Read it before
  adding a field.**

Everything else is server state via React Query. The whole mutable surface is
seven `useState`s in the provider (active document, historical log, the two
create-modal flags, the edit-fields flag, printing-all, pending-edits).

**Two derived values nothing outside the provider may recombine:**
`isActiveDocumentEditable` (role AND document exists AND status editable AND
server `isEditable` AND not previewing history) and `readOnlyReason`. Consume
them; do not re-derive read-only in a new component.

Modal setters are **guarded in the provider** so a reader can never flip them.

## Chrome

| Component                   | What it is                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `DocHeader`                 | Black top bar. Brand, filename, date, Clipboard, **Signature button**, close                              |
| `DocToolbar`                | White sub-bar. Status action, Remove / Restore, print, print-all, toggles                                 |
| `PagesSidebar`              | Left rail — live pages; removed documents only behind a collapsed "Show removed (n)" toggle at the bottom |
| `HistorySidebar`            | Right rail — **Activity** (snapshots) on top, **Customizations** below                                    |
| `EditCurrentDocumentButton` | Floating bottom-right FAB → the edit-fields modal                                                         |

All of them import styles from the **shared** `pages/editor/DocumentEditor.module.css`
rather than owning a CSS module.

**Removing a document archives it** — there is no delete endpoint. An archived
document is not a page: it has no page number, is skipped by "Print all", and no
longer holds its type's one-per-student slot, so a fresh one can be created.
`isLiveDocument` (`documents.status.ts`) is the one test for this. A bank
certificate and its statement are removed and restored together
(`findBankPartner` in `utils/documentTypeMenu.ts`, matched on reason and archive time). Restore is disabled while a live document of
the same one-per-student type exists, so it can never leave two.

- **The backend list hides archived documents unless asked** (since 1.2.0).
  `documentsApi.listByApplicant` sends `include_archived=true` — the Archived
  group, the applicant panel and the list-row button all need them, and they
  share one cache entry. `documentsApi.list` takes `includeArchived`.
- **Restore returns the status the document had when removed** (`draft` or
  `ready`; `draft` for anything removed before 2026-10-29); the toast says which.
  Restore stays **one click** — `documentsApi.restore(id, reason?)` accepts the
  optional reason, the toolbar does not ask for it (the removal already carries
  a mandatory one, and restore is itself reversible).

Modals follow one of three patterns: a context flag (`EditFieldsModal`,
`CreateDocumentModal` — both render `DocumentFormModal`, which adds the sticky
Clipboard button), local `useState` in the page (the two panels), or a fully
imperative `@peppermint/admin` modal (`openReasonConfirmModal` for archive).

## The template seam

`documentTypeConfig.ts` is the registry: `type → { label, Form, Template,
ConfigBar?, formModalSize?, templateVersion?, formSchema? }`.

- **`templateVersion`** is sent as `template_version` on **create only**
  (`getTemplateVersion`). Every Woda letter is created as `"2"`; everything else
  takes the backend's `"1"`. `Document.templateVersion` is mapped but **no
  template branches on it yet** — older Woda content is recognised by its shape
  (see WODA letters), which is what keeps it rendering.
- **A form's `onSubmit` returns the save's promise.** `EditFieldsModal` and
  `CreateDocumentModal` close only when it resolves; on a refusal the provider
  toasts and the modal stays open with the operator's edits. Forms may ignore
  the promise; the certificate form awaits it to mark server field errors.

- **`Template`** renders the document. Templates live in `@/components/templates/`
  and are **pure presentational components** — they receive resolved data and
  never fetch.
- **`Form`** is the create/edit field set, shown in a modal.
- **`ConfigBar`** is the **Customizations** panel in the right rail. Optional; a
  type without one shows "No Customizations for this Document". When the
  document is read-only (`isActiveDocumentEditable`) `HistorySidebar` shows the
  `readOnlyReason` copy instead of mounting the bar.

| ConfigBar              | Types                                  | Channel                  | Writes                                                                      |
| ---------------------- | -------------------------------------- | ------------------------ | --------------------------------------------------------------------------- |
| `BankConfigBar`        | every `bank-*`                         | `onUpdate` + `onPersist` | page gaps only                                                              |
| `WodaConfigBar`        | every `woda-*`                         | `onUpdate` + `onPersist` | `show_refno`, `wodadoc_refno`, `show_dispatch_no`, `dispatch_no`; page gaps |
| `LetterConfigBar`      | every `lor-*` / `moi-*`                | `onUpdate` + `onPersist` | page gaps, header line, letter-no./date row                                 |
| `CertificateConfigBar` | `student-certificate`                  | `onUpdate` + `onPersist` | see Student certificate content; page gaps                                  |
| `CvEuropassConfigBar`  | `student-cv-europass`                  | `onUpdate` + `onPersist` | `appearance`; page gaps                                                     |
| `PageLayoutConfigBar`  | `student-cv`, `-standard`, `-extended` | `onUpdate` + `onPersist` | page gaps only                                                              |

**Page layout: every type has header and footer gaps.** One control,
`components/PageLayoutControls`, sits in every panel above. It writes only
`content.headerProps` (`height` = header gap, `paddingBottom` = footer gap, in
inches; on LOR/MOI also `showHeaderLine` / `showHeaderRow`) and **saves them**,
bank included (bank gaps used to be preview-only and were lost on reload).
Rules and defaults are in `utils/pageLayout.ts`:

- **Defaults per family, matching what each printed before.** Bank 1in / 0.5in
  (`BANK_PAGE_GAPS`); Woda, LOR and MOI 1in / 0 (`LETTER_PAGE_GAPS`, since they
  never had a footer gap); the certificate and CVs 0 / 0 (`FULL_PAGE_GAPS`).
  `PageGap` requires its family's defaults, so none can pick up another's. A
  document that stores no gap prints exactly as before.
- **The footer gap is space after the content, as on bank pages**, not a band
  pinned to the sheet's bottom. A statement's rows per page follow only the
  header gap (`36 - (height-1)/0.2`, unchanged), so a large footer gap on a full
  statement page can push its last rows off the sheet.
- **Templates print gaps with `PageGap`** (`@/components/templates/PageGap`;
  bank's `BankPaddingSpace` is now a thin wrapper of it). It reads
  `storedHeaderProps` from the template context (what the document stores, no
  defaults) with its family's defaults. The certificate and CV adapters wrap
  their templates in `ContextEditor.Provider` for this. While a gap is being
  adjusted, every gap shows as a green band (`data-page-gap-active` on `<body>`).
- **LOR/MOI header switches** replace the legacy inverted `enableLine` /
  `enable` flags. Those are still read when the new key is unset
  (`isHeaderLineShown`, `isHeaderRowShown`), never written. Hidden items keep
  their space, so the letter does not shift.
- **The save cycle is `hooks/usePanelContentPersist`**: the `WodaConfigBar`
  rules (debounced, merged onto the freshest content, flushed on unmount, a
  refused save restores only its own keys) as a hook. Use it for any new
  persisting control instead of copying the cycle again.
- **Edit-fields saves keep `headerProps`.** `WodaForm` and the bank forms already
  merged saved keys. The Standard, Extended and plain CV forms now spread
  `initialContent` under their values. They still open with default values on
  edit, which is a known bug owned by the CV-builder work.

- **Adapters** (`utils/createTemplateAdapter.tsx`, and per-type files like
  `document-types/student-certificate/CertificateTemplate.tsx`) sit between the
  two, resolving `document.content` into the shape a template wants.

**A ConfigBar has two update channels and they are not interchangeable:**
`onUpdate` writes the local cache only (instant preview), while `onPersist`
PATCHes.
Anything that must survive a reload or a print needs `onPersist`.

> **`content` is PATCHed WHOLESALE.** Always merge from the freshest cache
> content and send the complete object — never a partial. This is why every
> persisting ConfigBar keeps a `contentRef` and merges at flush time, with an
> unmount flush so a debounced save is not lost when the panel closes or the
> document switches.

## Student certificate content

**The one body the backend validates** (`documents/INTEGRATION.md` §7): on create
and on every PATCH with content, snake_case keys; a refusal is 400
`DOCUMENTS_CONTENT_INVALID` with `error.details.fields` keyed by path
(`marking[2].present`). Folder: `document-types/student-certificate/`.

| File                             | Role                                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `certificateContent.ts`          | **Pure.** `normalizeCertificateContent` (read either era) / `toStoredCertificateContent` (write the validated keys only)                    |
| `certificateForm.utils.ts`       | Zod schema mirroring the backend rules, content ↔ form values, `serverPathToFormPath`; `applyServerFieldErrors` returns placed and unplaced |
| `CertificateFormTabs.tsx`        | The form's two tabs (General details · Attendance & grades), both kept mounted; error-count badge per tab                                   |
| `certificateTabs.ts`             | **Pure.** Field path → tab; error counts per tab; first tab with an error                                                                   |
| `CertificateAttendanceField.tsx` | Start month + number of months → the month rows; asks before removing months that hold data                                                 |
| `attendanceRange.ts`             | **Pure.** Month-range maths: generate, read back, plan a resize (keeps typed data), year rollover                                           |
| `CertificateForm.tsx`            | Form; seeds a NEW certificate from the prefill; marks server refusals                                                                       |
| `CertificateConfigBar.tsx`       | Customizations: issue date, signatories, study status — writes only those keys (`withCertificatePanelChange`)                               |
| `CertificateTemplate.tsx`        | Adapter → `StudentCertificateData` (`@/context/DocumentContext`)                                                                            |
| `useCertificatePhoto.ts`         | Resolves `photo_media_id` to a URL, reusing the editor's current photo                                                                      |

- **Two tabs, one form.** One `FormWrapper` and one Save. Both panels stay
  mounted (`keepMounted`), so switching tabs keeps every typed value. Save runs
  `form.validate()` first and opens the first tab (General before Attendance)
  holding an error; a `DOCUMENTS_CONTENT_INVALID` refusal opens the tab of the
  first marked field. Unplaceable refusals and the prefill notice sit above the tabs.
- **Hours per class sits with attendance.** It is `course_hours_per_day` (printed as hours per day), shown beside Start month / Number of months because class hours = days held × hours per class; an error on it marks the Attendance tab.
- **Attendance is a month range.** A start month and a number of months (1–12)
  generate consecutive rows across year ends. Changing them keeps the days and
  hours of months still in range, adds empty rows, and asks before removing rows
  that hold data. A table that forms no unbroken run (older certificates: gaps,
  repeats, an unreadable month) shows as saved with a note and per-row month
  pickers until a range is picked.
- **Clipboard:** the free-text fields (name parts, address, course name and
  level, branch name and phone) use `bindClipboardFields(form, { family:
"certificate" })`; the sticky header button comes from `DocumentFormModal`.
- **Read both, write only the new.** Certificates saved before 2026-10-29 use
  the template's old keys (`gender: "Male"`, top-level grades, `coursehour`,
  `studyType`, `instructorId`/`directorId`, `customBranch`/`customBranchNo`,
  `batch.course.*`, `issueDate`, `studentName`, `program`). Every reader goes
  through `normalizeCertificateContent`, so they open, preview and print
  unchanged. **Only an Edit-fields save migrates a body** — it rewrites it under
  the new keys and drops the old ones (`LEGACY_CERTIFICATE_KEYS`), with every
  field on screen and validated first.
- **The Customizations panel never migrates.** `withCertificatePanelChange`
  writes only its four keys (`issue`, `study_type`, `instructor_id`,
  `director_id`) onto the stored body as it is, plus one lossless fix:
  `gender` lowercased (`"Male"` is refused). If older data still breaks a rule,
  the panel reverts its preview to the content before the change and lists the
  fields to fix in Edit fields — preview and print never show an unsaved choice.
- **No attendance row is ever dropped or rewritten in passing.** `toYearMonth`
  reads `"2024-08"`, `"2024-8"`, `"2024-08-15"`, `"2024/8"`, bare numbers and
  English month names. A row it still can't place (`0`, `13`, free text) opens in
  the form with its stored text and "pick the month"; the save waits for it.
  The printed table has one slot per month, so such a row is not printed.
  Stored numbers pass through unclamped; the schema keeps them valid.
- **Every printed field is entered in the certificate's own form or its
  Customizations panel.** Nothing needs filling in on the applicant's profile.
  Keep it that way — the prefill only seeds editable fields.
- **Prefill seeds a NEW certificate only**: name parts, date of birth, gender,
  address (current, else permanent, `formatted`), `photo_media_id`.
  `FormWrapper` reads `initial` once, so the form waits for a **fresh** prefill
  fetch (`isFetchedAfterMount`; the hook keeps no cache) and for the applicant
  summary (at most 4 s); a failed prefill opens it empty with a notice.
- **Photograph.** The photo field edits the applicant's photograph; the save
  stores whichever is current as `photo_media_id` (`resolvePhotoMediaId`). The
  template prints the stored one — reusing the editor's resolved URL when it is
  the current photo, otherwise resolving the stored id itself (the byte query is
  shared by file id, so the common case downloads nothing extra).
  No `photo_media_id` (older certificates) → stored `image`, else current photo.
- **Server field errors land on the open form.** `saveDocumentContent` /
  `createDocumentWithContent` reject after the provider's toast; the form maps
  each path (`marking[i].*` → `attendance.i.*`, `grades.x` → `x`,
  `course_books[i]` → `course_books`, others by name) with `form.setErrors`, and
  lists the unplaceable ones (`photo_media_id`) in an alert above the fields.
  The form's `finalSubmitFn` returns `ok: true` on purpose — `ok: false` would
  add a second, generic toast. Both also reject (with a toast) when the editor
  sends nothing (reader, missing document, no applicant), so a modal never
  closes on a no-op.
- **Customizations refusals**: the toast names the fields
  (`describeContentSaveError`, `utils/contentFieldErrors.ts`) and the panel shows
  them with "open Edit fields". `onPersist` returns the save's promise for this.
  A certificate whose stored photograph was archived after saving is refused on
  its next content save; opening Edit fields and saving re-pins the current photo.

## CV builder (`student-cv`)

The plain "CV" type is a builder: `document-types/student-cv/` +
`components/templates/student-cv/`. Content is v2 (`cv_version: 2`,
`cvBuilderContent.ts`, pure): personal details, summary, and lists of education,
work, languages and tests, training, references and a custom section, plus how it
prints (`layout` classic/modern, `accent`, `font_family`, `sections` order,
visibility and `page_break_before`).

- **Read both eras.** A v1 CV (`{summary, skills, experience}`, always empty) reads as
  v2 defaults, keeping `image`, `headerProps` and a non-empty summary
  (`normalizeCvBuilderContent`). Every reader goes through it.
- **Form** (`CvBuilderForm`, `FormWrapper` + Zod `cvBuilderSchema`):
  - **Layout.** One vertical tab per section, each with an entry count and an
    error badge. A failed save opens the first errored tab.
  - **Lists.** List sections are declared as field descriptors and rendered by
    `components/CvListEditor`: collapsible cards, up/down, remove with Undo.
  - **Seeding.** A CV never built opens seeded from the prefill once: personal
    details, education (newest first; B.S. years converted to A.D. and flagged
    "check the years"), test results. Work experience has no source; it is typed.
  - **Saving.** The form writes only its own keys onto the document's content as
    it is at save time, not as it was when the modal opened (`toCvContent`), so a
    Customizations change made meanwhile survives.
- **Customizations** (`CvBuilderConfigBar`, `usePanelContentPersist`): layout, accent
  (`CV_ACCENTS`, dark enough for coloured text), font, the section list
  (show/hide, up/down, "Start on a new page"), the overflow alert, then the page gaps.
  It writes only `layout`/`accent`/`font_family`/`sections`, onto a complete v2 body.
- **Pagination is manual.** Print clips each sheet, so the template renders one
  page element per "Start on a new page" break, measures each page, and reports
  a too-full one (`cvOverflow.ts`: a window event, so the template stays free of
  editor state; the last report per document is kept, so a panel that opens later
  still sees it). The preview marks the cut; the panel names the page and section.
- **Adapter** (`CvTemplate.tsx`): a built CV prints only what it stores (an empty
  phone stays empty); a CV never built shows the applicant's name, email and phone
  from the summary. Photo: stored `image`
  override, else the applicant's photograph.
- Standard and Extended CVs are separate types. Their Edit fields now open with
  the saved values (`utils/savedFormValues.ts`).

## Prefill

`useDocumentPrefill(applicantId, { enabled })` (`hooks/useDocumentPrefill.ts`,
exported from the barrel) → `GET /documents/prefill/<applicant_id>/`, mapped to
camelCase `DocumentPrefill` (`documentPrefill.types.ts`). Key
`documentPrefillKey(id)`, outside the documents tree. No cache (`gcTime: 0`,
`refetchOnMount: "always"`) — seed only once `isFetchedAfterMount`; no retry.
`fetchDocumentPrefill(queryClient, id)` in the same file is the imperative read
(`fetchQuery`, same options) for flows with no form to mount.

Two consumers, one per creation path:

| Path                                       | Seeded where                                          | File                                                                |
| ------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------- |
| Create modal (`student-certificate`)       | the form, before `FormWrapper` mounts                 | `document-types/student-certificate/CertificateForm.tsx`            |
| Quick-create (every Woda, LOR, MOI letter) | the **default content, at creation**, in the provider | `context/quickCreateContent.ts` → `utils/prefillDocumentContent.ts` |

- **Why quick-create seeds at creation, not on first Edit fields.** These
  letters have no create form — "Add page" POSTs `getDefaultDocumentContent`
  straight away. Creation is the only moment that is unambiguously "new";
  "never edited" has no reliable marker (letters made before this change look
  identical), so seeding on a first edit would re-seed old letters. The page
  also previews with the applicant's details from its first render.
- **The gate is `DocumentTypeConfig.formSchema`.** `createSchemaForm(schema)`
  (`components/WodaForm`) builds every Woda/LOR/MOI form and attaches its
  schema; the registry exposes it. No schema (bank pair, CVs, certificate) → no
  prefill read; a schema with no seedable field (`woda-agriculture-income`) →
  no read either (`schemaUsesPrefill`) — it carries identity numbers.
- **`seedContentFromPrefill` (pure) rules:** only keys the letter's form shows
  or its default content holds; only into blank values (defaults such as legal
  basis, institution constants, stock relations are never overwritten); a
  `null` relative/address leaves the field as it was. A seeded parent or
  grandparent name brings its honorific's form default ("Mr."/"Mrs.") when blank.
  Gender: `male`/`female` set `applicant_gender`, `student_pronoun`,
  `student_kinship`, and the honorific — "Mr." for a man; a woman keeps a female
  honorific she has, else "Ms." (marital status is not on the file); `other`,
  `undisclosed` and blank change nothing. Addresses are written the ward-office
  way, `municipality-ward, district` (`wardAddress`, falling back to `formatted`);
  Woda letters use the **permanent** address only; LOR/MOI `student_address`
  falls back to the current one. B.S. dates as `YYYY/MM/DD`. The affidavit's
  sponsor and three signers are named only while their relation still reads
  Grandfather / Grandmother / Father / Mother.
- **Failure:** the letter is still created, unseeded, with one yellow notice
  ("Applicant details not filled in"). The "Add page" button is disabled for the
  whole read + create (`isCreatingDocument`).
- **Not seeded:** place of birth, citizenship issue district, occupation, the
  relatives table, `parent_citizenship_no`, the agriculture landowner — no
  unambiguous source. The Standard, Extended and Europass CV forms are not seeded
  (the builder "CV" seeds itself; see CV builder).

## WODA letters

Ward-office letters, in two **sets** (`WODA_CATEGORIES` in
`documentTypeDefinitions.ts`), each its own "Add page" submenu:

| Set                                | Slugs                                                                                                               | Templates                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `japan` — "Woda Documents - Japan" | `woda-dob`, `-relationship`, `-occupation`, `-income`, `-tax-clearance`, `-family`, plus the older address/fiscal/… | `components/templates/woda/<folder>/`         |
| `english` — "… - English Country"  | `woda-english-dob`, `-relationship`, `-income`                                                                      | `components/templates/woda/english/<folder>/` |

- **A new letter is frontend-only.** The backend accepts any well-formed
  `woda-*` slug (`documents/INTEGRATION.md` §5); add it to `WODA_VARIANTS`
  with its `category`, to `wodaComponents` in `documentTypeConfig.ts`, and seed
  wording in `utils/defaultDocumentContent.ts`.
- **Templates are assembled from shared parts** in `components/templates/woda/`
  (`WodaPage`, `WodaSubject`, `WodaApplicantIdentity`, `WodaMembersTable`,
  `WodaTable`, `WodaPhotoGrid`, `WodaFiscalPeriods`, `WodaSignatureBlock`) and
  the pure helpers in `wodaFormat.ts`. The two sets differ in wording and
  table shape, not in parts.
- **Reference and dispatch numbers are Customizations, not Edit fields**
  (`document-types/woda-config-bar/`). `WodaConfigBar` has a "Print reference
  no." and a "Print dispatch no." switch, each revealing its number. It writes
  only the keys changed (of `show_refno`, `wodadoc_refno`, `show_dispatch_no`,
  `dispatch_no`) onto the stored body — never migrates anything else — previews
  via `onUpdate`, saves debounced via `onPersist` with an unmount flush, and on
  a refused save puts just those keys back (`restoreWodaReference`) and says so.
  - **The switch reads what prints.** Its state is `isWodaLineShown` — the
    template's own rule: a stored flag wins; a letter saved without flags prints
    a number that has text. Toggling writes that one flag; editing a number also
    pins its flag on, so clearing the text cannot hide the input mid-edit. An
    untouched unset flag stays unset, so opening the panel never changes the
    printout.
  - The edit forms no longer show these fields. `WodaForm` merges every
    `initialContent` key over the schema defaults and submits them back, so an
    Edit-fields save keeps them. New letters seed both flags `false` and both
    numbers `""` (`utils/defaultDocumentContent.ts`); the prefill never touches
    them.
- **Forms are schemas**, rendered by `components/WodaForm`. Shared sections
  live in `utils/wodaCommonSections.ts`; the Japan and English birth and
  relationship forms are one schema each, parameterised by legal basis
  (`utils/wodaDefaults.ts`). Each type's form is
  `createSchemaForm(schema, { displayName })` — it carries the schema for the
  registry's `formSchema` (see Prefill). LOR/MOI use the same factory through
  `utils/sharedForms.tsx` + `utils/letterFormSchema.ts`.
- **Honorifics are one list** (`utils/honorifics.ts`), used by every Woda,
  affidavit and LOR/MOI person field: `LIVING_HONORIFICS` (Mr. / Mrs. / Ms.) for
  the applicant or student, `PERSON_HONORIFICS` (the same plus "Late") for
  parents, relatives, sponsors and landowners. The pickers are comboboxes, so a
  value saved earlier ("Miss", "Dr.") still shows and prints. A recommender's
  academic title stays its own list in `letterFormSchema.ts`.
- **Clipboard**: every text/textarea field has the saved-snippets button — see
  "Clipboard on document forms" below. A schema field's `clipboardKey` only
  overrides the derived key.
- **New letters are created with `template_version: "2"`** (registry
  `templateVersion`); letters created before keep `"1"`. Nothing branches on it.
- **Old content keeps rendering.** The relationship letter still prints the
  single `extra_relation` relative when a document has no `relatives` list,
  and a blank occupation note or family paragraph prints the standard wording.

## Annual income sync (Woda)

An applicant's **Annual income** letter (`woda-income`) is the master for the fields
four other letters repeat. Rules: `utils/wodaIncomeSync.ts` (pure; its header has the
table).

| Follower                  | Takes from Annual income                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `woda-tax-clearance`      | applicant, parents, earning guardian, fiscal years, the whole income table, spokesperson                     |
| `woda-occupation`         | the same minus fiscal years; the income table's source **names** only (owners stay its own, matched by name) |
| `woda-english-income`     | applicant, spokesperson                                                                                      |
| `woda-agriculture-income` | spokesperson                                                                                                 |

- **Opt-in link, stored on the follower:** `income_sync_linked: true` +
  `income_sync_master_id`. A follower created while a live income letter exists
  starts linked to the newest one and filled from it (quick-create, in the
  provider: `seedFromIncomeMaster`). **Every other letter stays unlinked** (created
  before an income letter existed, or before this feature), so a new or near-blank
  income letter never overwrites it. The operator links it from the form.
- **Workspace only.** A standalone editor holds one document, so there the forms are
  plain (no banner, no locks) and an Annual income save pushes nothing.
- **States** (`incomeSyncState`): `linked`, `unlinked`, `master-removed` (linked, but
  its income letter was removed: fields unlock).
- **Follower form** (`WodaForm` with `documentType`, `components/IncomeSyncBanner`):
  - **Banner.** Blue = synced: the "Sync with Annual income" switch, plus "Edit in
    Annual income", which switches the active document with the modal open and asks
    first when there are unsaved edits. Yellow = not synced / master removed. Gray =
    no Annual income letter yet. A "Follows" picker appears when there are several.
  - **Locked fields.** While linked, the shared fields are `readOnly` + `filled` with
    a "From Annual income" chip on their section. The income table is read-only (and
    its rows can't be added or removed); Occupation's Owner column stays editable.
  - **Fills on open.** A linked follower opens with Annual income's current values,
    so it can never be saved out of date.
  - **Linking replaces values.** It confirms first, naming the fields it replaces.
    Linking and unlinking change the form only, and take effect on Save.
- **Master form**: a line naming the letters it also fills; Save reads "Save and update
  N letters".
- **Push** (`hooks/useIncomeSyncPush`, called from `saveDocumentContent` after an
  Annual income save, whatever the save path):
  - Each linked follower whose shared fields differ is merged from its content as
    cached at that moment (`readCachedDocuments`, not the render-lagged ref) and saved
    whole. Content has no revision check, so a follower's own panel save already in
    flight can still race it.
  - Ready letters are updated too and named "(ready)".
  - A follower with `isEditable === false` is skipped.
  - One toast reports it: green when updated; yellow when some were skipped; red, not
    auto-closing, when one failed ("open it and save" heals it, since it fills on open).
- **Pages sidebar**: a red "Out of date" badge (linked but behind) or a yellow "Not
  synced" badge (unlinked while an income letter exists). Synced letters get none.

## Clipboard on document forms

The personal clipboard (`@/modules/admin/clipboard`, owner-only, never gated) is
reachable from every document form in two ways.

**1. A button on the side of every free-text field** (`ClipboardFieldSuggest` in the
input's right section: saved snippets for that field, "Save this value"). Never on
number, date (incl. date-like text such as B.S. dates, CV periods), combobox/select,
switch or segmented controls; not in repeatable tables (Woda occupations rows, the
bank statement's transaction sheet). Inserts go through the field's own form
`onChange`, so validation and dirty state follow.

| Form                                                 | How                                                     | Family                                                            |
| ---------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| Every Woda letter (Japan + English), LOR/MOI         | `WodaForm` — automatic for `text` / `textarea` controls | `woda` / `lor` / `moi` (`clipboardFamily` via `createSchemaForm`) |
| `BankStatementForm`, `BankCertificateForm`           | `bindClipboardFields(form, { family: "bank" })`         | `bank`                                                            |
| `CvEuropassForm`, `CvExtendedForm`, `CvStandardForm` | `bindClipboardFields(form, { family: "cv" })`           | `cv`                                                              |
| `CvForm` (student-cv)                                | no text fields                                          | —                                                                 |
| Student certificate                                  | not yet — family `certificate` reserved                 | —                                                                 |

**Key rule**: the field's explicit key if it has one (schema `clipboardKey`, or
`clip(path, label, { clipboardKey })`), else `<family>.<field path>` with list
indexes dropped (`deriveFieldKey`). So `woda.applicant_name` is one key across every
Woda letter, and both bank forms share `bank.statement_account_holder`. Explicit
keys kept so existing snippets still match: the Woda spokesperson section, tax
clearance office, occupation, affidavit, LOR recommender, MOI signatory, bank
spokesperson, and `cv.reference.*` (both Extended-CV referees). Rule and labels:
`modules/admin/clipboard/docs/AI.md`.

**Adding it to a new form field** — one spread:

```tsx
const clip = bindClipboardFields(form, { family: "cv", disabled: isLoading });
<TextInput
  {...form.getInputProps("religion")}
  {...clip("religion", "Religion")}
/>;
```

`{ multiline: true }` for a `Textarea`. A schema form needs nothing. A form in a new
family: add its family name to `FAMILY_LABELS` in `clipboard.fieldKeys.ts`.

**2. A sticky Clipboard button on the form** — `components/DocumentFormModal`, the
modal both `EditFieldsModal` and `CreateDocumentModal` render (so every type's
`Form`, the certificate included, gets it). The button sits in the modal header
(sticky — visible however far the form scrolls), beside the close button. It opens the
full `ClipboardDrawer` at `CLIPBOARD_DRAWER_OVER_MODAL_Z_INDEX` (250) above the modal
(200), rendered as the modal's sibling so no drawer event reaches the form; the modal
ignores Escape while the drawer is open. The form stays mounted underneath — nothing
typed is lost; closing the drawer returns focus to the button. **Show a document form
anywhere else → use `DocumentFormModal`, not a bare `Modal`.**

Layers: modal 200 → drawer 250 → field popovers and tooltips 300 → the drawer's
confirms/select lists 400–500. Escape in a field popover closes only the popover
(`data-mantine-stop-propagation`). The editor header's own Clipboard button
(`DocHeader`) is unchanged.

## The signature seam

**This module does not own signatories.** `@/modules/admin/signatures` does, and
the dependency runs **documents → signatures, never the reverse** (`DocHeader`
imports that module's barrel, so the other direction would close a cycle).

| File                                                                | Role                                                                 |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `hooks/useSignatures.ts`                                            | Thin mapper: `Signatory` DTO → the editor's `Signature` render shape |
| `hooks/useCertificateSignatures.ts`                                 | Resolves the **two** named signatories to usable image URLs          |
| `document-types/student-certificate/certificateSignatureOptions.ts` | Shared picker labels                                                 |

Three things to know:

1. **The picker resolves no images.** `Signature` carries `signature_source`,
   `signature_file_id` and `signature_image_url` but **no resolved image** —
   uploaded bytes need an authenticated fetch, and a picker of twenty names must
   not mean twenty audited downloads.
2. **The adapter resolves exactly two**, by a fixed pair of hook calls, because
   a certificate has two signature slots. Never loop `useResolvedSignatureImage`.
   This keeps every certificate template unchanged — it still receives a
   `signature_image` string and still finds its signer by id.
3. **The picker only ever lists `status: "active"` signatories.** A document that
   names a signatory who has since been retired renders a **blank** signature
   block, because the id will not be found in the list. That is pre-existing and
   deliberate: `documents` stores the id as an opaque string and nothing
   validates it, so the picker is the only guard.

`Signature.validFrom`/`validTo` and `utils/signatureValidity.ts` were **removed**:
no endpoint ever supplied those fields, so every signatory read as "unbounded"
and the picker suffix was always `""`. The annotation that replaced it —
"(no image)", from `signature_source` — says something true.

## Access

- `RequireDocumentAccess` (`caps.documents`) is the **read** gate. A reader who
  may not write is admitted and gets a read-only editor.
- `caps.documentWrite` is the separate write right. Do not put write checks back
  into the read gate.
- `caps.documentBankFamilies` hides the two bank families. **Ergonomics, not a
  security control** — nothing client-side stops a hand-edited
  `/documents/standalone/<id>`.
- `caps.signatories` gates the Signature button. Distinct from `documentWrite`.
- `LEAD_MANAGER_DOCUMENT_READ_ENABLED` in `config/access/capabilities.ts` is
  `false`; the read-only surfaces are built behind it so they all flip together.
