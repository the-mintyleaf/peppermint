/**
 * Annual income → the letters that repeat its fields.
 *
 * An applicant's Woda **Annual income** letter (`woda-income`) is the master. The
 * fields it shares with the letters below are typed once, there:
 *
 * | Follower                  | Shares                                                                   |
 * | ------------------------- | ------------------------------------------------------------------------ |
 * | `woda-tax-clearance`      | applicant, parents, earning guardian, fiscal years, the whole income table, spokesperson |
 * | `woda-occupation`         | applicant, parents, earning guardian, the income-source NAMES, spokesperson |
 * | `woda-english-income`     | applicant, spokesperson (identity only; its table has another shape)     |
 * | `woda-agriculture-income` | spokesperson (its only identity field; the landowner is its own)          |
 *
 * A follower is **linked** only while it stores `income_sync_linked: true` and the
 * income letter it names (`income_sync_master_id`) is still live. A letter created
 * while an income letter exists is linked from the start; any other (created before
 * one existed, or before this feature) stays unlinked until the operator turns sync
 * on, so a new or near-blank income letter never overwrites it. A linked follower
 * copies the shared fields whenever its master is saved, and its form shows them
 * locked.
 *
 * Pure: no React, no API. `DocumentEditorProvider` decides when to call it.
 */

import type { Document, DocumentContent } from "../documents.types";
import { isLiveDocument } from "../documents.status";

export const INCOME_MASTER_TYPE = "woda-income";

/** Stored on a follower: `true` = it follows its income letter. Absent = unlinked. */
export const SYNC_LINKED_KEY = "income_sync_linked";
/** Stored on a follower: the income letter it follows. */
export const SYNC_MASTER_KEY = "income_sync_master_id";

const APPLICANT_KEYS = [
  "applicant_honorific",
  "applicant_name",
  "applicant_permanent_address",
];
const PARENT_KEYS = [
  "applicant_father_honorific",
  "applicant_father_name",
  "applicant_mother_honorific",
  "applicant_mother_name",
];
const GUARDIAN_KEYS = ["applicant_earning_guardian"];
const FISCAL_KEYS = [1, 2, 3].flatMap((n) => [
  `fiscal_${n}_ad`,
  `fiscal_${n}_start`,
  `fiscal_${n}_end`,
]);
const SPOKESPERSON_KEYS = [
  "spokesperson_name",
  "spokesperson_post",
  "spokesperson_contact",
];

/** The income table's key, on the master and on both letters that take it. */
export const INCOME_SOURCES_KEY = "occupations";

interface FollowerPlan {
  /** Plain fields copied as they are. */
  keys: string[];
  /** The income table: every column (`rows`), the source names only (`names`), or none. */
  incomeSources: "rows" | "names" | null;
}

const FOLLOWERS: Record<string, FollowerPlan> = {
  "woda-tax-clearance": {
    keys: [
      ...APPLICANT_KEYS,
      ...PARENT_KEYS,
      ...GUARDIAN_KEYS,
      ...FISCAL_KEYS,
      ...SPOKESPERSON_KEYS,
    ],
    incomeSources: "rows",
  },
  "woda-occupation": {
    keys: [
      ...APPLICANT_KEYS,
      ...PARENT_KEYS,
      ...GUARDIAN_KEYS,
      ...SPOKESPERSON_KEYS,
    ],
    incomeSources: "names",
  },
  "woda-english-income": {
    keys: [...APPLICANT_KEYS, ...SPOKESPERSON_KEYS],
    incomeSources: null,
  },
  "woda-agriculture-income": {
    keys: [...SPOKESPERSON_KEYS],
    incomeSources: null,
  },
};

type Content = Record<string, unknown>;
type IncomeRow = Record<string, unknown>;

export function isIncomeFollower(type: string): boolean {
  return type in FOLLOWERS;
}

export function isIncomeMaster(type: string): boolean {
  return type === INCOME_MASTER_TYPE;
}

/** Whether a follower's sync is switched on (its master may still be gone). */
export function isFollowerLinked(
  content: DocumentContent | undefined,
): boolean {
  return (content as Content | undefined)?.[SYNC_LINKED_KEY] === true;
}

/** The income letter a follower's content names, if any. */
export function namedMasterId(
  content: DocumentContent | undefined,
): string | null {
  const id = (content as Content | undefined)?.[SYNC_MASTER_KEY];
  return typeof id === "string" && id !== "" ? id : null;
}

/** `content` linked to `masterId`. The shared fields are applied separately. */
export function withIncomeLink<T extends DocumentContent>(
  content: T,
  masterId: string,
): T {
  return { ...content, [SYNC_LINKED_KEY]: true, [SYNC_MASTER_KEY]: masterId };
}

/** `content` unlinked: it keeps its values and stops following. */
export function withoutIncomeLink<T extends DocumentContent>(content: T): T {
  return { ...content, [SYNC_LINKED_KEY]: false };
}

/**
 * The form fields a linked follower shows locked. For Occupation the income
 * table is listed too: its source names are locked, its owners are not
 * (`lockedIncomeColumns`).
 */
export function syncedFieldNames(followerType: string): string[] {
  const plan = FOLLOWERS[followerType];
  if (!plan) return [];
  return plan.incomeSources ? [...plan.keys, INCOME_SOURCES_KEY] : plan.keys;
}

/** Which income-table columns a follower takes from its master. */
export function lockedIncomeColumns(followerType: string): string[] | "all" {
  const mode = FOLLOWERS[followerType]?.incomeSources;
  if (mode === "rows") return "all";
  if (mode === "names") return ["name"];
  return [];
}

/** The follower types that copy from an income letter. */
export function incomeFollowerTypes(): string[] {
  return Object.keys(FOLLOWERS);
}

/** Live income letters, newest first. */
export function incomeMasters(documents: Document[]): Document[] {
  return documents
    .filter((doc) => doc.type === INCOME_MASTER_TYPE && isLiveDocument(doc))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Where a follower stands:
 * - `linked`: it follows `master`, a live income letter.
 * - `master-removed`: sync is on, but the income letter it followed is gone;
 *   `master` is the newest live one, if any, offered instead.
 * - `unlinked`: sync is off; `master` is the newest live income letter, if any,
 *   offered for linking.
 */
export type IncomeSyncState =
  | { kind: "linked"; master: Document }
  | { kind: "master-removed"; master: Document | null }
  | { kind: "unlinked"; master: Document | null };

export function incomeSyncState(
  documents: Document[],
  followerContent: DocumentContent | undefined,
): IncomeSyncState {
  const masters = incomeMasters(documents);
  const newest = masters[0] ?? null;
  if (!isFollowerLinked(followerContent)) {
    return { kind: "unlinked", master: newest };
  }
  const named = namedMasterId(followerContent);
  const master = masters.find((doc) => doc.id === named);
  return master
    ? { kind: "linked", master }
    : { kind: "master-removed", master: newest };
}

/** Live followers that follow `masterId`. */
export function linkedFollowers(
  documents: Document[],
  masterId: string,
): Document[] {
  return documents.filter(
    (doc) =>
      isIncomeFollower(doc.type) &&
      isLiveDocument(doc) &&
      isFollowerLinked(doc.content) &&
      namedMasterId(doc.content) === masterId,
  );
}

function rowsOf(content: Content, key: string): IncomeRow[] {
  const rows = content[key];
  return Array.isArray(rows)
    ? rows.filter((row): row is IncomeRow => !!row && typeof row === "object")
    : [];
}

const sameText = (a: unknown, b: unknown) =>
  String(a ?? "")
    .trim()
    .toLowerCase() ===
  String(b ?? "")
    .trim()
    .toLowerCase();

/**
 * Occupation's table from the master's: one row per income source. A row keeps
 * the owner of the follower's row with the same name, each follower row used
 * once and in order, so two "Farming" rows keep their two owners. A source with
 * no name matches nothing and starts with no owner.
 */
function namesOnlyRows(masterRows: IncomeRow[], followerRows: IncomeRow[]) {
  const used = new Set<number>();
  return masterRows.map((row) => {
    const named = String(row.name ?? "").trim() !== "";
    const index = named
      ? followerRows.findIndex(
          (own, i) => !used.has(i) && sameText(own.name, row.name),
        )
      : -1;
    if (index >= 0) used.add(index);
    return {
      name: row.name ?? "",
      owner: index >= 0 ? (followerRows[index].owner ?? "") : "",
    };
  });
}

/**
 * `followerContent` with every field it shares written from `masterContent`.
 * Nothing it does not share is touched (its own keys, `headerProps`, reference
 * numbers, the sync flags).
 */
export function applyIncomeMaster<T extends DocumentContent>(
  followerType: string,
  followerContent: T,
  masterContent: DocumentContent,
): T {
  const plan = FOLLOWERS[followerType];
  if (!plan) return followerContent;
  const master = masterContent as Content;
  const follower = followerContent as Content;
  const next: Content = { ...follower };
  for (const key of plan.keys) {
    if (key in master) next[key] = master[key];
  }
  if (plan.incomeSources === "rows") {
    next[INCOME_SOURCES_KEY] = rowsOf(master, INCOME_SOURCES_KEY).map(
      (row) => ({ ...row }),
    );
  } else if (plan.incomeSources === "names") {
    next[INCOME_SOURCES_KEY] = namesOnlyRows(
      rowsOf(master, INCOME_SOURCES_KEY),
      rowsOf(follower, INCOME_SOURCES_KEY),
    );
  }
  return next as T;
}

/** Whether applying the master would change anything (so a save is needed). */
export function differsFromIncomeMaster(
  followerType: string,
  followerContent: DocumentContent,
  masterContent: DocumentContent,
): boolean {
  return (
    fieldsDifferingFromIncomeMaster(
      followerType,
      followerContent,
      masterContent,
    ).length > 0
  );
}

/**
 * A new follower's content: linked to the newest live income letter and filled
 * from it, when the applicant has one. Without one it starts unlinked.
 */
export function seedFromIncomeMaster<T extends DocumentContent>(
  type: string,
  content: T,
  documents: Document[],
): T {
  if (!isIncomeFollower(type)) return content;
  const master = incomeMasters(documents)[0];
  if (!master) return content;
  return withIncomeLink(
    applyIncomeMaster(type, content, master.content),
    master.id,
  );
}

/** The follower's shared fields that differ from the master's, by form field name. */
export function fieldsDifferingFromIncomeMaster(
  followerType: string,
  followerContent: DocumentContent,
  masterContent: DocumentContent,
): string[] {
  const applied = applyIncomeMaster(
    followerType,
    followerContent,
    masterContent,
  ) as Content;
  const current = followerContent as Content;
  return syncedFieldNames(followerType).filter(
    (key) => JSON.stringify(applied[key]) !== JSON.stringify(current[key]),
  );
}

const SHARED_SUMMARY: Record<string, string> = {
  "woda-tax-clearance":
    "Applicant, parents, earning guardian, fiscal years, income sources and spokesperson",
  "woda-occupation":
    "Applicant, parents, earning guardian, income-source names and spokesperson",
  "woda-english-income": "Applicant and spokesperson",
  "woda-agriculture-income": "Spokesperson",
};

/** What a follower takes from Annual income, in words ("Applicant and spokesperson"). */
export function sharedFieldsSummary(followerType: string): string {
  return SHARED_SUMMARY[followerType] ?? "";
}

/**
 * The pages sidebar's mark for a follower, only when it is an exception:
 * linked but behind its master (a push failed or was skipped), or not synced
 * while an income letter it could follow exists. A synced letter gets none.
 */
export function incomeSyncMark(
  documents: Document[],
  doc: Document,
): "out-of-date" | "not-synced" | null {
  if (!isIncomeFollower(doc.type) || !isLiveDocument(doc)) return null;
  const state = incomeSyncState(documents, doc.content);
  if (state.kind === "linked") {
    return differsFromIncomeMaster(doc.type, doc.content, state.master.content)
      ? "out-of-date"
      : null;
  }
  return state.master ? "not-synced" : null;
}
