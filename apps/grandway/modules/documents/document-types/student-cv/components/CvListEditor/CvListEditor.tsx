"use client";

import { useRef, useState } from "react";
import {
  ActionIcon,
  Button,
  Collapse,
  Grid,
  Group,
  MonthPickerInput,
  NumberInput,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
  UnstyledButton,
  VisuallyHidden,
  notifications,
} from "@peppermint/ui";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { useFormInstance } from "@peppermint/admin";

import { bindClipboardFields } from "@/modules/admin/clipboard";

import type {
  CvBuilderFormValues,
  CvEntryCardProps,
  CvEntryFieldsProps,
  CvEntryInputProps,
  CvListEditorProps,
} from "../../CvBuilderForm.types";

type Entry = Record<string, unknown>;

function readList(values: CvBuilderFormValues, path: string): Entry[] {
  const value = path
    .split(".")
    .reduce<unknown>((node, key) => (node as Entry | undefined)?.[key], values);
  return Array.isArray(value) ? (value as Entry[]) : [];
}

/**
 * A repeatable section (education, jobs, tests …) as a list of cards. A saved
 * entry collapses to a one-line summary; a new or invalid one opens. Each card
 * moves up or down (buttons, so the keyboard can do it) and is removed at once
 * with an Undo, since asking first would slow the common case.
 */
export function CvListEditor({
  path,
  noun,
  fields,
  blank,
  summarize,
  emptyText,
  disabled,
  renderExtra,
  renderNote,
}: CvListEditorProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const entries = readList(form.getValues(), path);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  // Numbers each Undo notification, so a second removal never reuses the first's id.
  const undoSeq = useRef(0);

  const hasError = (index: number) =>
    Object.keys(form.errors).some((key) => key.startsWith(`${path}.${index}.`));
  const isOpen = (index: number) => expanded.has(index) || hasError(index);
  const toggle = (index: number) =>
    setExpanded((open) => {
      const next = new Set(open);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const add = () => {
    form.insertListItem(path, blank());
    setExpanded((open) => new Set(open).add(entries.length));
  };

  const move = (from: number, to: number) => {
    form.reorderListItem(path, { from, to });
    setExpanded(new Set([to]));
    setAnnouncement(
      `${capitalize(noun)} moved to position ${to + 1} of ${entries.length}`,
    );
  };

  const remove = (index: number) => {
    const removed = entries[index];
    form.removeListItem(path, index);
    setExpanded(new Set());
    undoSeq.current += 1;
    const id = `cv-undo-${path}-${undoSeq.current}`;
    notifications.show({
      id,
      color: "gray",
      message: (
        <Group justify="space-between" gap="sm" wrap="nowrap">
          <Text size="sm">{capitalize(noun)} removed.</Text>
          <Button
            size="xs"
            variant="subtle"
            onClick={() => {
              // Clamped: other entries may have been removed since.
              const length = readList(form.getValues(), path).length;
              form.insertListItem(path, removed, Math.min(index, length));
              notifications.hide(id);
            }}
          >
            Undo
          </Button>
        </Group>
      ),
    });
  };

  return (
    <Stack gap="sm">
      {entries.length === 0 ? (
        <Paper withBorder p="md" radius="sm">
          <Text size="sm" c="dimmed" ta="center">
            {emptyText}
          </Text>
        </Paper>
      ) : (
        entries.map((entry, index) => (
          <EntryCard
            // Index keys: entries have no ids, and the form addresses them by index.
            key={index}
            path={path}
            index={index}
            count={entries.length}
            noun={noun}
            summary={summarize(entry) || `New ${noun}`}
            note={renderNote?.(entry)}
            open={isOpen(index)}
            disabled={disabled}
            fields={fields}
            onToggle={() => toggle(index)}
            onMove={move}
            onRemove={() => remove(index)}
            extra={renderExtra?.(index)}
          />
        ))
      )}
      <Button
        variant="light"
        fullWidth
        leftSection={<PlusIcon size={16} aria-hidden />}
        onClick={add}
        disabled={disabled}
      >
        Add {noun}
      </Button>
      <VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>
    </Stack>
  );
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** One entry: its summary row (toggle + move + remove), and its fields when open. */
function EntryCard({
  path,
  index,
  count,
  noun,
  summary,
  note,
  open,
  disabled,
  fields,
  extra,
  onToggle,
  onMove,
  onRemove,
}: CvEntryCardProps) {
  const position = `${noun} ${index + 1}`;
  return (
    <Paper withBorder p="sm" radius="sm">
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <UnstyledButton
          onClick={onToggle}
          aria-expanded={open}
          style={{ flex: 1, minWidth: 0 }}
        >
          <Group gap={6} wrap="nowrap">
            {open ? (
              <CaretDownIcon size={14} aria-hidden />
            ) : (
              <CaretRightIcon size={14} aria-hidden />
            )}
            <Text size="sm" fw={500} truncate>
              {summary}
            </Text>
          </Group>
        </UnstyledButton>
        <Group gap={2} wrap="nowrap">
          <ActionIcon
            variant="subtle"
            size="sm"
            aria-label={`Move ${position} up`}
            disabled={disabled || index === 0}
            onClick={() => onMove(index, index - 1)}
          >
            <ArrowUpIcon size={14} aria-hidden />
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            size="sm"
            aria-label={`Move ${position} down`}
            disabled={disabled || index === count - 1}
            onClick={() => onMove(index, index + 1)}
          >
            <ArrowDownIcon size={14} aria-hidden />
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="red"
            size="sm"
            aria-label={`Remove ${position}`}
            disabled={disabled}
            onClick={onRemove}
          >
            <TrashIcon size={14} aria-hidden />
          </ActionIcon>
        </Group>
      </Group>
      {note}
      <Collapse expanded={open}>
        <EntryFields
          path={path}
          index={index}
          fields={fields}
          disabled={disabled}
          extra={extra}
        />
      </Collapse>
    </Paper>
  );
}

function EntryFields({
  path,
  index,
  fields,
  disabled,
  extra,
}: CvEntryFieldsProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const clip = bindClipboardFields(form, { family: "cv", disabled });
  const entry = readList(form.getValues(), path)[index] ?? {};
  return (
    <Stack gap="sm" pt="sm">
      <Grid gap="sm" columns={6}>
        {fields.map((field) => (
          <Grid.Col key={field.name} span={{ base: 6, sm: field.span ?? 6 }}>
            <EntryInput
              fieldPath={`${path}.${index}.${field.name}`}
              field={field}
              disabled={disabled || field.disabledWhen?.(entry) === true}
              clip={clip}
            />
          </Grid.Col>
        ))}
      </Grid>
      {extra}
    </Stack>
  );
}

/** One declared input, bound to the form at `fieldPath`. */
function EntryInput({ fieldPath, field, disabled, clip }: CvEntryInputProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const input = form.getInputProps(fieldPath);
  const common = {
    label: field.label,
    placeholder: field.placeholder,
    description: field.description,
    required: field.required,
    disabled,
  };
  switch (field.kind) {
    case "textarea":
      return (
        <Textarea
          {...common}
          autosize
          minRows={3}
          {...input}
          {...(field.clipboard
            ? clip(fieldPath, field.label, { multiline: true })
            : {})}
        />
      );
    case "year":
      return (
        <NumberInput
          {...common}
          hideControls
          allowDecimal={false}
          min={1950}
          max={2100}
          {...input}
          value={(input.value as number | null) ?? ""}
          onChange={(value) =>
            form.setFieldValue(
              fieldPath,
              typeof value === "number" ? value : null,
            )
          }
        />
      );
    case "month":
      return (
        <MonthPickerInput
          {...common}
          clearable
          valueFormat="MMM YYYY"
          error={input.error}
          value={input.value ? `${input.value as string}-01` : null}
          onChange={(value) =>
            form.setFieldValue(
              fieldPath,
              value ? String(value).slice(0, 7) : "",
            )
          }
          popoverProps={{ zIndex: 300 }}
        />
      );
    case "select":
      return (
        <Select
          {...common}
          data={field.options ?? []}
          comboboxProps={{ zIndex: 300 }}
          {...input}
        />
      );
    default:
      return (
        <TextInput
          {...common}
          {...input}
          {...(field.clipboard ? clip(fieldPath, field.label) : {})}
        />
      );
  }
}
