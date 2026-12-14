"use client";

import { Avatar, Badge, Box, Group, Stack, Text } from "@peppermint/ui";
import { RowActionsMenu } from "@peppermint/admin";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";

import {
  formatNoteTime,
  noteCategoryLabel,
  toPickerValue,
  userLabel,
} from "../../NotesPanel.utils";
import type { NotesPanelNote } from "../../NotesPanel.types";
import { NoteForm } from "../NoteForm";
import type { NoteCardProps } from "./NoteCard.types";

/**
 * One note in the feed, read the way a conversation is: who wrote it and when
 * on the first line (with their initials as the avatar), then the text. A
 * note that isn't a plain general one says its category in a word. Provenance
 * markers (backdated, edited, carried over from the lead) follow as facts in
 * words, never colour alone, and the only levers (edit/delete) live behind
 * the note's menu, apart from the facts.
 */
export function NoteCard({
  note,
  canModify,
  isEditing,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
  bodyLabel,
  popoverZIndex,
}: NoteCardProps) {
  if (isEditing) {
    return (
      <Box py="sm">
        <NoteForm
          mode="edit"
          initialValues={{
            body: note.body,
            noted_at: toPickerValue(note.noted_at),
            category: note.category,
          }}
          submitLabel="Save changes"
          bodyLabel={bodyLabel}
          showCategory
          onSubmit={(values) => onSave(note, values)}
          onCancel={onCancelEdit}
          popoverZIndex={popoverZIndex}
        />
      </Box>
    );
  }

  const bsDate = note.noted_at_bs?.display;
  const author = userLabel(note.author);

  return (
    <Group
      component="article"
      align="flex-start"
      wrap="nowrap"
      gap="sm"
      py="sm"
    >
      <Avatar size={32} radius="xl" name={author} color="initials" />
      <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
        <Group
          justify="space-between"
          align="flex-start"
          wrap="nowrap"
          gap="xs"
        >
          <Group gap={6} wrap="wrap" style={{ minWidth: 0 }}>
            <Text size="sm" fw={600}>
              {author}
            </Text>
            <Text size="xs" c="dimmed">
              <time dateTime={note.noted_at}>
                {formatNoteTime(note.noted_at)}
              </time>
              {bsDate ? ` · ${bsDate} BS` : null}
            </Text>
            {note.category !== "general" ? (
              <Badge size="xs" variant="light" color="grape" radius="sm">
                {noteCategoryLabel(note.category)}
              </Badge>
            ) : null}
          </Group>
          {canModify ? (
            <RowActionsMenu<NotesPanelNote>
              record={note}
              aria-label="Note actions"
              actions={[
                {
                  label: "Edit",
                  icon: <PencilSimpleIcon size={14} aria-hidden />,
                  onClick: onEdit,
                },
                {
                  label: "Delete",
                  icon: <TrashIcon size={14} aria-hidden />,
                  color: "red",
                  dividerBefore: true,
                  onClick: onDelete,
                },
              ]}
            />
          ) : null}
        </Group>

        <Text
          size="sm"
          style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
        >
          {note.body}
        </Text>

        {note.is_backdated || note.source_lead_id || note.updated_by ? (
          <Group gap={6} wrap="wrap">
            {note.source_lead_id ? (
              <Badge size="xs" variant="light" color="blue" radius="sm">
                From lead
              </Badge>
            ) : null}
            {note.is_backdated ? (
              <>
                <Badge size="xs" variant="light" color="gray" radius="sm">
                  Backdated
                </Badge>
                <Text size="xs" c="dimmed">
                  written{" "}
                  <time dateTime={note.created_at}>
                    {formatNoteTime(note.created_at)}
                  </time>
                </Text>
              </>
            ) : null}
            {note.updated_by ? (
              <Text size="xs" c="dimmed">
                {note.is_backdated || note.source_lead_id ? "· " : null}
                Edited by {userLabel(note.updated_by)} ·{" "}
                <time dateTime={note.updated_at}>
                  {formatNoteTime(note.updated_at)}
                </time>
              </Text>
            ) : null}
          </Group>
        ) : null}
      </Stack>
    </Group>
  );
}
