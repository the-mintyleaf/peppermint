# CreatableSelect

A searchable select whose dropdown can end in a row that creates the typed text as a
new option. It's for pickers whose options come from another resource (a country, a
category), so a missing option can be added without leaving the form.

## Location

`packages/ui/src/components/CreatableSelect/`

## Files

| File                       | Purpose                                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| `CreatableSelect.tsx`      | Component and `CreateOptionError`                                          |
| `CreatableSelect.types.ts` | `CreatableSelectProps`, `CreatableSelectOption`, `CreatableSelectMessages` |
| `index.ts`                 | Barrel export                                                              |

## Key decisions

- **Built on Mantine `Combobox` + `useCombobox`, not a wrapped `Select`.** `Select` can't
  render an action row with a second line, or a footer, except by putting a sentinel
  option in `data` and intercepting it in `onChange`, and that sentinel can leak into form
  state. The create row's value (`CREATE_OPTION_VALUE`) is handled in `onOptionSubmit` and
  never reaches `onChange`.
- **Presentational.** It fetches nothing and creates nothing. `onCreate(query)` belongs to
  the app: it calls the API and resolves with the option to select (or `null` when the
  caller handled the create itself, e.g. by opening a small form). A rejection means the
  caller has already told the user. A `CreateOptionError` rejection shows its message
  under the field instead.
- **When the create row shows.** Only while the user is typing, the trimmed query is
  non-empty, nothing matches it exactly (normalised; `matchText` over `label`), and
  `isCreatable(query)` allows it. It sits below the scrolling options, inside the listbox,
  so it stays keyboard-reachable without scrolling.
- **Keyboard.** The first row is highlighted on every keystroke, so Enter picks the best
  match, or creates when the create row is the only one. That effect is keyed on the text
  only: the `useCombobox` store is a new object every render, and re-running on it would
  undo arrow-key navigation.
- **Pending.** The input is `readOnly` with `aria-busy` and a loader, not `disabled`,
  because disabling would drop focus. An `aria-live="polite"` region announces "Adding …"
  and then the result.
- **The displayed text follows the value.** A value change from outside (picked,
  created, reset) always rewrites the input and clears an inline create error. A label
  change (options arriving after the value) does so only while the user isn't typing.
  `""` and `null` both mean nothing selected. When `onCreate` resolves `null`, or fails
  after the user has left the field, the input goes back to the selected label.
- **A just-created option is held only while it is the value.** Until `data` (refetched by
  the app) contains it, it's appended so the label never blanks. As soon as the value
  moves on, it's dropped, so it can't linger in a list whose scope changed (a campus of
  the previous institution).
- **`comboboxProps` can't replace the store.** It's typed without `store` /
  `onOptionSubmit` / `children` and spread before them.
- **Footer.** `footer` renders in `Combobox.Footer`, which prevents mouse-down there from
  blurring the input; otherwise the dropdown would close before a link in it is clicked.

## Constraints

- `"use client"`: Mantine combobox hooks.
- No internal package imports (`@peppermint/ui` rule). Notifications, mutations and
  duplicate handling belong to the app. In grandway that's `lib/useCreatableReference.ts`.
- Single value only. No multi variant exists yet; none of the current pickers needs one.
