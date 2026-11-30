"use client";

import { useState } from "react";
import {
  ActionIcon,
  Badge,
  Box,
  Group,
  Paper,
  Stack,
  Text,
  VisuallyHidden,
} from "@peppermint/ui";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import {
  ITEM_STATUS_COLORS,
  ITEM_STATUS_LABELS,
  ITEM_TYPE_COLORS,
  ITEM_TYPE_SHORT_LABELS,
} from "../../../checklists.labels";
import type {
  ChecklistDetail,
  ChecklistItem,
  ItemStatus,
} from "../../../checklists.types";
import { ChecklistItemStatusSwitch } from "./ChecklistItemStatusSwitch";
import classes from "./ChecklistItemsList.module.css";
import { EditChecklistItemModal } from "./EditChecklistItemModal";
import { ItemStatusModal } from "./ItemStatusModal";

interface ChecklistItemsListProps {
  checklist: ChecklistDetail;
  /** Item ids named in a `CHECKLISTS_REQUIRED_ITEMS_PENDING` 409 — highlighted, not hidden. */
  outstandingIds?: Set<string>;
}

/** Outstanding work first — blocked, then pending — then the three resolved statuses. */
const STATUS_ORDER: ItemStatus[] = [
  "blocked",
  "pending",
  "completed",
  "waived",
  "not_applicable",
];

/** The status switch's column: one width for every row, so the labels line up. */
const SWITCH_WIDTH = 160;

/** Horizontal padding inside the row's content column, in pixels (`sm`). */
const CONTENT_PAD = 12;

interface StatusGroup {
  status: ItemStatus;
  items: ChecklistItem[];
}

/** Groups in `STATUS_ORDER`, each internally by `display_order`. Empty groups are dropped. */
function groupByStatus(items: ChecklistItem[]): StatusGroup[] {
  return STATUS_ORDER.map((status) => ({
    status,
    items: items
      .filter((item) => item.status === status)
      .sort((a, b) => a.display_order - b.display_order),
  })).filter((group) => group.items.length > 0);
}

/**
 * One item: the status switch as the row's own left edge — the card carries no
 * padding of its own, so the control runs flush to the border, full height,
 * and the whole left band is the thing you click. The work sits in a padded
 * column beside it: label (with `**` where the item is required), then the
 * type tag and the edit control at the right edge, then any secondary lines —
 * description, status note, evidence — under the label.
 *
 * The switch *is* the item's status — there is no separate status badge, and
 * no "Update status" button, because the thing showing the state is the thing
 * that changes it.
 */
function ItemRow({
  checklist,
  item,
  isOutstanding,
  frozen,
  onOpenStatusModal,
  onEdit,
}: {
  checklist: ChecklistDetail;
  item: ChecklistItem;
  isOutstanding: boolean;
  frozen: boolean;
  onOpenStatusModal: (item: ChecklistItem, initialStatus: ItemStatus) => void;
  onEdit: (item: ChecklistItem) => void;
}) {
  const details = [
    item.description,
    item.status_note ? `Note: ${item.status_note}` : "",
    item.evidence_file ? "Evidence attached" : "",
  ].filter(Boolean);

  return (
    <Paper
      withBorder
      p={0}
      radius="sm"
      style={
        isOutstanding
          ? { borderColor: "var(--mantine-color-red-5)" }
          : undefined
      }
    >
      <Group align="stretch" wrap="nowrap" gap={0}>
        <Box
          w={SWITCH_WIDTH}
          className={classes.gutter}
          style={{ flexShrink: 0 }}
        >
          <ChecklistItemStatusSwitch
            checklistId={checklist.id}
            item={item}
            frozen={frozen}
            onOpenStatusModal={onOpenStatusModal}
          />
        </Box>

        <Stack
          gap={4}
          px={CONTENT_PAD}
          py="xs"
          style={{ flex: 1, minWidth: 0 }}
        >
          <Group align="center" wrap="nowrap" gap="sm">
            <Text size="xs" fw={500} style={{ flex: 1, minWidth: 0 }}>
              {item.label}
              {item.is_required ? (
                <>
                  {/* Required is a mark, not a tag — it sits on the label the
                      way a footnote marker does, and says so to a screen
                      reader instead of reading out two asterisks. */}
                  <Text span c="orange" fw={700} aria-hidden>
                    {" "}
                    **
                  </Text>
                  <VisuallyHidden> (required)</VisuallyHidden>
                </>
              ) : null}
            </Text>

            <Group gap={6} wrap="nowrap" style={{ flexShrink: 0 }}>
              {isOutstanding ? (
                <Badge size="xs" variant="filled" color="red">
                  Outstanding
                </Badge>
              ) : null}
              <Badge
                size="xs"
                variant="light"
                color={ITEM_TYPE_COLORS[item.item_type]}
              >
                {ITEM_TYPE_SHORT_LABELS[item.item_type]}
              </Badge>
            </Group>

            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={`Edit ${item.label}`}
              onClick={() => onEdit(item)}
            >
              <PencilSimpleIcon size={16} aria-hidden />
            </ActionIcon>
          </Group>

          {details.length > 0 ? (
            <Stack gap={2}>
              {details.map((line) => (
                <Text key={line} size="xs" c="dimmed">
                  {line}
                </Text>
              ))}
            </Stack>
          ) : null}
        </Stack>
      </Group>
    </Paper>
  );
}

/**
 * The checklist as a worklist: items banded under their status, outstanding
 * bands first, so "what is left" is read off the page instead of assembled
 * from a flat list. Only statuses actually in use get a band — a checklist
 * nobody has waived anything on never shows an empty "Waived" heading.
 */
export function ChecklistItemsList({
  checklist,
  outstandingIds,
}: ChecklistItemsListProps) {
  const [statusFor, setStatusFor] = useState<{
    item: ChecklistItem;
    initialStatus: ItemStatus;
  } | null>(null);
  const [editFor, setEditFor] = useState<ChecklistItem | null>(null);

  // Item status only moves while the checklist is open for work: the API 409s
  // an item change on a completed checklist (reopen first) and on an archived
  // one (`FLOWS.md` — "Work an applicant's list to completion", step 3).
  const frozen =
    checklist.status === "completed" || checklist.status === "archived";

  const groups = groupByStatus(checklist.items);

  if (groups.length === 0) {
    return (
      <Text size="xs" c="dimmed">
        No items on this checklist yet.
      </Text>
    );
  }

  return (
    <Stack gap="lg">
      {groups.map((group) => (
        <Stack key={group.status} gap="xs">
          <Group gap="xs">
            <Text size="xs" fw={700} tt="uppercase" c="dimmed">
              {ITEM_STATUS_LABELS[group.status]}
            </Text>
            <Badge
              size="xs"
              variant="light"
              color={ITEM_STATUS_COLORS[group.status]}
            >
              {group.items.length}
            </Badge>
          </Group>

          {group.items.map((item) => (
            <ItemRow
              key={item.id}
              checklist={checklist}
              item={item}
              isOutstanding={outstandingIds?.has(item.id) ?? false}
              frozen={frozen}
              onOpenStatusModal={(target, initialStatus) =>
                setStatusFor({ item: target, initialStatus })
              }
              onEdit={setEditFor}
            />
          ))}
        </Stack>
      ))}

      {statusFor ? (
        <ItemStatusModal
          checklistId={checklist.id}
          applicantId={checklist.applicant.id}
          journeyId={checklist.journey}
          item={statusFor.item}
          initialStatus={statusFor.initialStatus}
          opened
          onClose={() => setStatusFor(null)}
        />
      ) : null}
      {editFor ? (
        <EditChecklistItemModal
          checklistId={checklist.id}
          item={editFor}
          opened={editFor !== null}
          onClose={() => setEditFor(null)}
        />
      ) : null}
    </Stack>
  );
}
