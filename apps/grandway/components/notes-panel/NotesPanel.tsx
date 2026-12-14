"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  Badge,
  Center,
  Divider,
  Group,
  Loader,
  Pagination,
  SegmentedControl,
  Select,
  Stack,
  Text,
} from "@peppermint/ui";
import { openReasonConfirmModal } from "@peppermint/admin";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import { NoteBlankIcon } from "@phosphor-icons/react/dist/csr/NoteBlank";

import { QueryErrorState } from "@/components/QueryErrorState";

import { NoteCard } from "./components/NoteCard";
import { NoteComposer } from "./components/NoteComposer";
import {
  useCreateNote,
  useDeleteNote,
  useNotesList,
  useUpdateNote,
} from "./NotesPanel.hooks";
import {
  NOTE_FILTERS,
  NOTE_ORDERING_OPTIONS,
  canModifyNote,
  changedNoteFields,
  getNoteErrorMessage,
  noteFilterCount,
  toApiNotedAt,
} from "./NotesPanel.utils";
import type {
  NoteFilter,
  NoteFormValues,
  NoteOrdering,
  NotesPanelNote,
  NotesPanelProps,
} from "./NotesPanel.types";

const EMPTY_COPY: Record<NoteFilter, string> = {
  all: "No notes yet.",
  general: "No general notes yet.",
  visit: "No visits logged yet. Log one when someone comes to the office.",
};

const FIRST_PAGES: Record<NoteFilter, number> = {
  all: 1,
  general: 1,
  visit: 1,
};

function isNoteFilter(value: string): value is NoteFilter {
  return NOTE_FILTERS.some((option) => option.value === value);
}

/**
 * The notes surface for one record (a lead drawer or an applicant file): the
 * note box on top, always open, then one feed of what was written, newest
 * first, filtered by category. Domain-agnostic: every request goes through
 * `adapter`, which the host module builds from its own `api.ts`.
 *
 * Output-contract states: **loading** centred loader (first load of a filter)
 * and a dimmed feed while a new page loads · **empty** per-filter copy ·
 * **request-failed** `QueryErrorState` with Retry · **pending mutation** the
 * form's loading button / the confirm modal's spinner · **permission-denied**
 * edit/delete only rendered for the author or an Admin; a 403 still toasts ·
 * **read-only / archived / deleted / converted** `readOnlyReason` swaps the
 * note box for an explanation and drops every lever · **conflicting edits** a
 * 404 (note gone) or 409 (record frozen since load) refetches the list and
 * calls `onWriteConflict` · **unsaved changes** the note box and the editor
 * ask before discarding text.
 */
export function NotesPanel<TNote extends NotesPanelNote>({
  adapter,
  currentUserId,
  isAdmin,
  readOnlyReason,
  subjectLabel = "record",
  pageSize = 20,
  onWriteConflict,
  popoverZIndex,
  composerId,
}: NotesPanelProps<TNote>) {
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [ordering, setOrdering] = useState<NoteOrdering>("-noted_at");
  const [pages, setPages] = useState(FIRST_PAGES);
  const [editingId, setEditingId] = useState<string | null>(null);

  const page = pages[filter];
  const category = filter === "all" ? undefined : filter;
  const query = useNotesList(adapter, {
    category,
    ordering,
    page,
    pageSize,
  });
  const mutationContext = { adapter, onWriteConflict };
  const createNote = useCreateNote(mutationContext);
  const updateNote = useUpdateNote(mutationContext);
  const deleteNote = useDeleteNote(mutationContext);

  const result = query.data;
  // A placeholder carried over from another filter still supplies the badge
  // counts, but its notes belong to that filter and must not render here.
  const sameFilter = result !== undefined && result.category === category;
  const notes: NotesPanelNote[] = result && sameFilter ? result.data : [];
  const counts = result?.counts;
  const pageCount =
    result && sameFilter ? Math.ceil(result.total / pageSize) : 0;
  const readOnly = Boolean(readOnlyReason);
  const bodyLabel = `Write a note about this ${subjectLabel}`;

  const setPage = (next: number) =>
    setPages((current) => ({ ...current, [filter]: next }));

  const selectFilter = (value: string) => {
    if (!isNoteFilter(value)) return;
    setFilter(value);
    setEditingId(null);
  };

  const changeOrdering = (value: string | null) => {
    if (!value) return;
    setOrdering(value as NoteOrdering);
    setPages(FIRST_PAGES);
  };

  const handleCreate = async (values: NoteFormValues) => {
    await createNote.mutateAsync({
      category: values.category,
      body: values.body.trim(),
      // Omitted = "now", stamped by the server at save time.
      ...(values.noted_at ? { noted_at: toApiNotedAt(values.noted_at) } : {}),
    });
    // Show what was just written: a note filed under another category than
    // the one on screen would otherwise vanish the moment it is saved.
    if (filter !== "all" && filter !== values.category) setFilter("all");
    setPages(FIRST_PAGES);
  };

  const handleSave = async (note: NotesPanelNote, values: NoteFormValues) => {
    const payload = changedNoteFields(note, values);
    if (payload) await updateNote.mutateAsync({ noteId: note.id, payload });
    setEditingId(null);
  };

  const handleDelete = (note: NotesPanelNote) => {
    const lastOnPage = notes.length === 1 && page > 1;
    openReasonConfirmModal({
      title: "Delete note",
      parentLabel: "Notes",
      hideReason: true,
      tone: "danger",
      alertTitle: "This removes the note for everyone",
      description:
        "It can't be restored from here. The deletion stays in this record's history.",
      confirmLabel: "Delete note",
      confirmColor: "red",
      onConfirm: async () => {
        // Step back first: the delete invalidates the list, and refetching a
        // page that no longer exists would flash an error.
        if (lastOnPage) setPage(page - 1);
        await deleteNote.mutateAsync(note.id);
        if (editingId === note.id) setEditingId(null);
      },
    });
  };

  const renderBody = (): ReactNode => {
    if (query.isError && !sameFilter) {
      return (
        <QueryErrorState
          message={getNoteErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      );
    }
    if (!sameFilter) {
      return (
        <Center py="xl">
          <Loader size="sm" aria-label="Loading notes" />
        </Center>
      );
    }
    if (notes.length === 0) {
      return (
        <Stack align="center" gap="xs" py="xl">
          <NoteBlankIcon size={28} aria-hidden />
          <Text size="sm" c="dimmed" ta="center">
            {EMPTY_COPY[filter]}
          </Text>
        </Stack>
      );
    }
    const isPaging = query.isPlaceholderData;
    return (
      <Stack gap="sm">
        {query.isError ? (
          <QueryErrorState
            message={getNoteErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        ) : null}
        <Stack
          gap={0}
          aria-busy={isPaging}
          style={{ opacity: isPaging ? 0.6 : 1 }}
        >
          {notes.map((note, index) => (
            <Stack key={note.id} gap={0}>
              {index > 0 ? <Divider /> : null}
              <NoteCard
                note={note}
                canModify={
                  !readOnly && canModifyNote(note, currentUserId, isAdmin)
                }
                isEditing={editingId === note.id}
                onEdit={(target) => setEditingId(target.id)}
                onCancelEdit={() => setEditingId(null)}
                onSave={handleSave}
                onDelete={handleDelete}
                bodyLabel="Edit the note"
                popoverZIndex={popoverZIndex}
              />
            </Stack>
          ))}
        </Stack>
        {pageCount > 1 ? (
          <Group justify="center">
            <Pagination
              size="sm"
              total={pageCount}
              value={page}
              onChange={setPage}
            />
          </Group>
        ) : null}
      </Stack>
    );
  };

  return (
    <Stack gap="md">
      {readOnlyReason ? (
        <Alert
          color="gray"
          variant="light"
          icon={<LockSimpleIcon size={18} aria-hidden />}
          title="Notes are read-only"
        >
          <Text size="sm">{readOnlyReason}</Text>
        </Alert>
      ) : (
        <NoteComposer
          defaultCategory={filter === "all" ? "general" : filter}
          bodyLabel={bodyLabel}
          bodyId={composerId}
          onCreate={handleCreate}
          popoverZIndex={popoverZIndex}
        />
      )}

      <Group justify="space-between" gap="xs" wrap="wrap">
        <SegmentedControl
          size="xs"
          aria-label="Filter notes by category"
          value={filter}
          onChange={selectFilter}
          data={NOTE_FILTERS.map((option) => ({
            value: option.value,
            label: (
              <Group gap={6} wrap="nowrap" justify="center">
                <span>{option.label}</span>
                {counts ? (
                  <Badge size="xs" variant="light" color="gray">
                    {noteFilterCount(counts, option.value)}
                  </Badge>
                ) : null}
              </Group>
            ),
          }))}
        />
        <Select
          size="xs"
          w={160}
          aria-label="Sort notes"
          data={NOTE_ORDERING_OPTIONS}
          value={ordering}
          onChange={changeOrdering}
          allowDeselect={false}
          comboboxProps={
            popoverZIndex !== undefined ? { zIndex: popoverZIndex } : undefined
          }
        />
      </Group>

      {renderBody()}
    </Stack>
  );
}
