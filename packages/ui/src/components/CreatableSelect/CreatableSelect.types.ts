import type { FocusEventHandler, ReactNode } from "react";
import type { ComboboxProps } from "@mantine/core";

export interface CreatableSelectOption {
  value: string;
  label: string;
  /**
   * The text a typed query is matched against, when it differs from the label
   * (a label of "Nepal (np)" matches on "Nepal"). Defaults to `label`.
   */
  matchText?: string;
}

export interface CreatableSelectMessages {
  /** Announced while a new option is being created. */
  creating?: (query: string) => string;
  /** Announced once it is created and selected. */
  created?: (label: string) => string;
}

export interface CreatableSelectProps {
  data: CreatableSelectOption[];
  /** The selected option's value; `null` (or omitted) when none is. */
  value?: string | null;
  onChange: (value: string | null, option?: CreatableSelectOption) => void;
  label?: ReactNode;
  description?: ReactNode;
  placeholder?: string;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Shows a clear button while a value is selected. */
  clearable?: boolean;
  /** Shows a loader in the right section (the options are loading). */
  loading?: boolean;
  /** Passed to the underlying `Combobox` (e.g. `zIndex`). Its store and option handler stay the component's own. */
  comboboxProps?: Omit<ComboboxProps, "store" | "onOptionSubmit" | "children">;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /** Called with the typed text, e.g. to search the server. */
  onSearchChange?: (query: string) => void;

  /** Offer the create row. Default `false`: the control is a plain searchable select. */
  canCreate?: boolean;
  /**
   * Create an option from the typed text. Resolve with it to select it; resolve
   * `null` when the caller handled the create itself (or it was cancelled).
   * Reject to keep the typed text and the dropdown open: the caller has already
   * told the user why. Reject with a `CreateOptionError` to show its message
   * under the field instead.
   */
  onCreate?: (query: string) => Promise<CreatableSelectOption | null>;
  /** The create row's text. Default: `Add "<query>"`. */
  createLabel?: (query: string) => ReactNode;
  /** A second, dimmed line on the create row, e.g. the code it will get. */
  createHint?: (query: string) => ReactNode;
  /** Extra condition for offering the create row (e.g. a code can be derived). */
  isCreatable?: (query: string) => boolean;
  /** How typed text and option text are compared. Default: trim + lowercase. */
  normalize?: (text: string) => string;
  /** Shown at the bottom of the dropdown, e.g. a "Manage …" link. */
  footer?: ReactNode;
  /** Shown when nothing matches and no create row is offered. */
  nothingFoundMessage?: ReactNode;
  messages?: CreatableSelectMessages;
}

/** Internal: the create row. */
export interface CreateOptionRowProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Draw a rule above it (there are options above). */
  divided: boolean;
  disabled: boolean;
}

/** Internal: the input's right section. */
export interface RightSectionProps {
  busy: boolean;
  clearable: boolean;
  onClear: () => void;
}
