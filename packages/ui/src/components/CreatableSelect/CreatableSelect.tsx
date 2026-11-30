"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CloseButton,
  Combobox,
  Group,
  InputBase,
  Loader,
  ScrollArea,
  Stack,
  Text,
  VisuallyHidden,
  useCombobox,
} from "@mantine/core";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import type {
  CreatableSelectOption,
  CreatableSelectProps,
  CreateOptionRowProps,
  RightSectionProps,
} from "./CreatableSelect.types";

/** The create row's value. Never reaches `onChange`, so it can't leak into a form. */
const CREATE_OPTION_VALUE = "\u0000creatable-select:create";

/**
 * Thrown from `onCreate` to show `message` under the field rather than in a
 * notification: for refusals the user can act on in the field itself.
 */
export class CreateOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CreateOptionError";
  }
}

const defaultNormalize = (text: string) => text.trim().toLowerCase();
const matchTextOf = (option: CreatableSelectOption) =>
  option.matchText ?? option.label;

/**
 * A searchable select whose dropdown can end in a row that creates the typed
 * text as a new option: for pickers whose options come from another resource
 * (a country, a category), so a missing one is added without leaving the form.
 *
 * Presentational: it fetches nothing and creates nothing itself. The app passes
 * `onCreate`, which calls its API, and gets back the option to select.
 */
export function CreatableSelect({
  data,
  value: rawValue = null,
  onChange,
  label,
  description,
  placeholder,
  error,
  required,
  disabled,
  clearable,
  loading,
  comboboxProps,
  onFocus,
  onBlur,
  onSearchChange,
  canCreate = false,
  onCreate,
  createLabel = (query) => `Add "${query}"`,
  createHint,
  isCreatable,
  normalize = defaultNormalize,
  footer,
  nothingFoundMessage = "Nothing found",
  messages,
}: CreatableSelectProps) {
  // `""` and `null` both mean "nothing selected" (forms use either).
  const value = rawValue || null;
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const inputRef = useRef<HTMLInputElement>(null);
  // A just-created option, held while it is the selected value and `data` (the
  // app refetching) doesn't have it yet, so its label never blanks. Dropped as
  // soon as the value moves on, so it can't linger in a list whose scope changed.
  const [created, setCreated] = useState<CreatableSelectOption | null>(null);
  const options = useMemo(
    () =>
      created &&
      created.value === value &&
      !data.some((o) => o.value === created.value)
        ? [...data, created]
        : data,
    [data, created, value],
  );
  const selected = options.find((o) => o.value === value) ?? null;
  const selectedLabel = selected?.label ?? "";

  const [search, setSearch] = useState(selectedLabel);
  const [isSearching, setIsSearching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  // Keep the input showing the selected label: always when the value changes
  // (picked, created, set or reset from outside), and when its label changes
  // (options arriving after the value) unless the user is typing.
  const [shownValue, setShownValue] = useState(value);
  const [shownLabel, setShownLabel] = useState(selectedLabel);
  if (shownValue !== value) {
    setShownValue(value);
    setShownLabel(selectedLabel);
    setSearch(selectedLabel);
    setIsSearching(false);
    setCreateError(null);
    if (created && created.value !== value) setCreated(null);
  } else if (!isSearching && shownLabel !== selectedLabel) {
    setShownLabel(selectedLabel);
    setSearch(selectedLabel);
  }

  const query = search.trim();
  const normalizedQuery = normalize(search);
  const filtered = isSearching
    ? options.filter((o) => normalize(matchTextOf(o)).includes(normalizedQuery))
    : options;
  const showCreate =
    canCreate &&
    Boolean(onCreate) &&
    isSearching &&
    query !== "" &&
    !options.some((o) => normalize(matchTextOf(o)) === normalizedQuery) &&
    (isCreatable?.(query) ?? true);

  // Highlight the first row as the user types, so Enter picks the best match,
  // or creates when the create row is all there is. Keyed on the text only: the
  // store object is new every render, and re-running on it would undo
  // arrow-key navigation.
  useEffect(() => {
    if (isSearching) combobox.selectFirstOption();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, isSearching]);

  /** Show the selected label again and stop filtering. */
  const stopSearching = () => {
    setIsSearching(false);
    setSearch(selectedLabel);
  };

  const handleCreate = async () => {
    if (!onCreate) return;
    setIsCreating(true);
    setCreateError(null);
    setAnnouncement(messages?.creating?.(query) ?? `Adding ${query}…`);
    try {
      const option = await onCreate(query);
      if (option) {
        setCreated(option);
        onChange(option.value, option);
        // Also when the value doesn't change (the existing one was selected already).
        setIsSearching(false);
        setSearch(option.label);
        setAnnouncement(
          messages?.created?.(option.label) ?? `${option.label} selected`,
        );
      } else {
        // The caller took it from here (or it was cancelled).
        stopSearching();
      }
      combobox.closeDropdown();
    } catch (failure) {
      if (failure instanceof CreateOptionError) {
        setCreateError(failure.message);
        setAnnouncement(failure.message);
      } else {
        setAnnouncement(`${query} was not added`);
      }
      // Keep the typed text to retry, unless the user has already left the field.
      if (globalThis.document?.activeElement !== inputRef.current) {
        stopSearching();
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleOptionSubmit = (optionValue: string) => {
    if (optionValue === CREATE_OPTION_VALUE) {
      void handleCreate();
      return;
    }
    const option = options.find((o) => o.value === optionValue);
    if (!option) return;
    onChange(option.value, option);
    setIsSearching(false);
    setSearch(option.label);
    setCreateError(null);
    combobox.closeDropdown();
  };

  const handleClear = () => {
    onChange(null);
    setSearch("");
    setCreateError(null);
  };

  return (
    <>
      <Combobox
        withinPortal
        {...comboboxProps}
        store={combobox}
        onOptionSubmit={handleOptionSubmit}
      >
        <Combobox.Target>
          <InputBase
            ref={inputRef}
            label={label}
            description={description}
            placeholder={placeholder}
            error={createError ?? error}
            required={required}
            disabled={disabled}
            readOnly={isCreating}
            aria-busy={isCreating || undefined}
            value={search}
            rightSection={
              <RightSection
                busy={Boolean(loading) || isCreating}
                clearable={Boolean(clearable && value && !disabled)}
                onClear={handleClear}
              />
            }
            rightSectionPointerEvents={
              clearable && value && !loading && !isCreating ? "all" : "none"
            }
            onChange={(event) => {
              setIsSearching(true);
              setSearch(event.currentTarget.value);
              setCreateError(null);
              onSearchChange?.(event.currentTarget.value);
              combobox.openDropdown();
            }}
            onClick={() => combobox.openDropdown()}
            onFocus={(event) => {
              combobox.openDropdown();
              onFocus?.(event);
            }}
            onBlur={(event) => {
              combobox.closeDropdown();
              if (!isCreating) {
                stopSearching();
                setCreateError(null);
              }
              onBlur?.(event);
            }}
          />
        </Combobox.Target>

        <Combobox.Dropdown>
          <Combobox.Options>
            <ScrollArea.Autosize mah={220} type="scroll">
              {filtered.map((option) => (
                <Combobox.Option
                  key={option.value}
                  value={option.value}
                  active={option.value === value}
                >
                  {option.label}
                </Combobox.Option>
              ))}
              {filtered.length === 0 && !showCreate ? (
                <Combobox.Empty>{nothingFoundMessage}</Combobox.Empty>
              ) : null}
            </ScrollArea.Autosize>
            {showCreate ? (
              <CreateOptionRow
                label={createLabel(query)}
                hint={createHint?.(query)}
                divided={filtered.length > 0}
                disabled={isCreating}
              />
            ) : null}
          </Combobox.Options>
          {footer ? (
            // Mouse down here must not blur the input, or the dropdown closes
            // before a link in the footer receives its click.
            <Combobox.Footer onMouseDown={(event) => event.preventDefault()}>
              {footer}
            </Combobox.Footer>
          ) : null}
        </Combobox.Dropdown>
      </Combobox>
      <VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>
    </>
  );
}

/** Loader while busy, a clear button when there is a value to clear, else the chevron. */
function RightSection({ busy, clearable, onClear }: RightSectionProps) {
  if (busy) return <Loader size="xs" />;
  if (!clearable) return <Combobox.Chevron />;
  return (
    <CloseButton
      size="sm"
      aria-label="Clear selection"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
    />
  );
}

/** The pinned last row that creates the typed text. A real option, so arrow keys reach it. */
function CreateOptionRow({
  label,
  hint,
  divided,
  disabled,
}: CreateOptionRowProps) {
  return (
    <Combobox.Option
      value={CREATE_OPTION_VALUE}
      disabled={disabled}
      style={{
        borderTop: divided
          ? "1px solid var(--mantine-color-default-border)"
          : undefined,
      }}
    >
      <Group gap="xs" wrap="nowrap" align="flex-start">
        <PlusIcon size={16} aria-hidden style={{ marginTop: 2 }} />
        <Stack gap={0}>
          <Text size="sm">{label}</Text>
          {hint ? (
            <Text size="xs" c="dimmed">
              {hint}
            </Text>
          ) : null}
        </Stack>
      </Group>
    </Combobox.Option>
  );
}
