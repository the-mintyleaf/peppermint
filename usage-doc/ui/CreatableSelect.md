# CreatableSelect

A searchable select that can create a missing option from the text typed into it.
Use it for a picker whose options come from another resource (countries, categories,
reasons), so the user doesn't have to leave the form to add one.

Don't use it for records too big to create from one field (an applicant, a journey, a
program). Link to the page that creates those instead.

```tsx
import { CreatableSelect, CreateOptionError } from "@peppermint/ui";

<CreatableSelect
  label="Country"
  data={countries.map((c) => ({ value: c.id, label: c.name }))}
  {...form.getInputProps("country")}
  canCreate={isAdmin}
  createLabel={(q) => `Add "${q}" as a new country`}
  createHint={(q) => `Code: ${toCode(q)}`}
  isCreatable={(q) => toCode(q) !== ""}
  onCreate={async (q) => {
    const country = await createCountry.mutateAsync({
      name: q,
      code: toCode(q),
    });
    return { value: country.id, label: country.name };
  }}
/>;
```

## Props

| Prop                                                                                                                      | Type                                                | Default           | Notes                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------- |
| `data`                                                                                                                    | `CreatableSelectOption[]`                           | —                 | `{ value, label, matchText? }`; `matchText` is what a query matches              |
| `value`                                                                                                                   | `string \| null`                                    | `null`            |                                                                                  |
| `onChange`                                                                                                                | `(value, option?) => void`                          | —                 | Called for a pick, a create, and a clear (`null`)                                |
| `canCreate`                                                                                                               | `boolean`                                           | `false`           | Without it, the control is a plain searchable select                             |
| `onCreate`                                                                                                                | `(query) => Promise<CreatableSelectOption \| null>` | —                 | Resolve the option to select it; `null` = you handled it; reject = keep the text |
| `createLabel`                                                                                                             | `(query) => ReactNode`                              | `Add "<query>"`   |                                                                                  |
| `createHint`                                                                                                              | `(query) => ReactNode`                              | —                 | Dimmed second line on the create row                                             |
| `isCreatable`                                                                                                             | `(query) => boolean`                                | —                 | Extra condition for offering the row                                             |
| `normalize`                                                                                                               | `(text) => string`                                  | trim + lowercase  | How a query and option text are compared                                         |
| `footer`                                                                                                                  | `ReactNode`                                         | —                 | Bottom of the dropdown                                                           |
| `nothingFoundMessage`                                                                                                     | `ReactNode`                                         | `"Nothing found"` | Shown when nothing matches and no create row is offered                          |
| `messages`                                                                                                                | `{ creating?, created? }`                           | —                 | Screen-reader announcements                                                      |
| `loading`                                                                                                                 | `boolean`                                           | —                 | Loader in the right section                                                      |
| `onSearchChange`                                                                                                          | `(query) => void`                                   | —                 | E.g. to search the server                                                        |
| `label`, `description`, `placeholder`, `error`, `required`, `disabled`, `clearable`, `comboboxProps`, `onFocus`, `onBlur` | as Mantine                                          |                   | Works with `form.getInputProps(...)`                                             |

## Errors

- Reject `onCreate` after showing a notification. The typed text stays so the user can
  retry or pick something else.
- Reject with `new CreateOptionError(message)` to show `message` under the field instead,
  for a refusal the user can act on there (e.g. "already exists but retired").
