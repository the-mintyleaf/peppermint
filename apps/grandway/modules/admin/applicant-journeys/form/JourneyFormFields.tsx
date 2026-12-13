"use client";

import {
  CreatableSelect,
  Group,
  NumberInput,
  Select,
  Switch,
  Textarea,
  TextInput,
} from "@peppermint/ui";
import { useFormInstance } from "@peppermint/admin";
// Concrete-file import — never the `institutions` barrel.
import {
  useCountries,
  useCreatableCountry,
} from "@/modules/admin/institutions/institutions.hooks";
import type { Country } from "@/modules/admin/institutions/institutions.types";
import type { JourneyFormValues } from "./JourneyForm.types";

/**
 * The journey's own field groups, shared by the full `JourneyForm` (create +
 * edit) and the guided `AddJourneyForm` (country → checklist → details). Each
 * reads the surrounding `FormWrapper` through `useFormInstance`, so any value
 * shape that extends `JourneyFormValues` can host them.
 */

const STUDY_LEVEL_OPTIONS = [
  { value: "school", label: "School" },
  { value: "certificate", label: "Certificate" },
  { value: "diploma", label: "Diploma" },
  { value: "bachelors", label: "Bachelor's" },
  { value: "postgraduate_diploma", label: "Postgraduate Diploma" },
  { value: "masters", label: "Master's" },
  { value: "phd", label: "PhD" },
  { value: "other", label: "Other" },
];

/** The journey stores the country's NAME (not its id), so options are keyed by name. */
function countryNameOption(country: Country) {
  return { value: country.name, label: country.name };
}

interface FieldGroupProps {
  isLoading: boolean;
}

interface TargetCountryFieldProps extends FieldGroupProps {
  label?: string;
  description?: string;
  /** Runs after the value is written — the guided form preselects a checklist here. */
  onCountryChange?: (country: string) => void;
}

/**
 * The journeys list tabs by country, and `GET /journeys/?target_country=` is a
 * partial match on whatever string was stored — so the value comes from the
 * countries reference list rather than being typed.
 *
 * Only usable countries are offered, but a value already on the record is
 * always kept selectable: journeys predating this picker hold free text, and a
 * country can be retired after the fact. Either way the option has to exist or
 * the Select would render blank and quietly rewrite the field on the next save.
 */
export function TargetCountryField({
  isLoading,
  label = "Destination country",
  description,
  onCountryChange,
}: TargetCountryFieldProps) {
  const { form } = useFormInstance<JourneyFormValues>();
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  // Admins can add a missing country by typing it (`dev-creatable-reference-selects`).
  const { creatableProps: countryCreatable } = useCreatableCountry(
    countryNameOption,
    { usableOnly: true },
  );
  const current = form.getValues().target_country;

  const options = countries
    .filter((country) => country.is_usable)
    .sort((a, b) => a.display_order - b.display_order)
    .map(countryNameOption);

  const data =
    current && !options.some((o) => o.value === current)
      ? [
          ...options,
          { value: current, label: `${current} (not in the country list)` },
        ]
      : options;

  const createHint = countryCreatable.canCreate
    ? "Type a new name to add a country you don't see."
    : undefined;

  return (
    <CreatableSelect
      label={label}
      description={
        [description, createHint].filter(Boolean).join(" · ") || undefined
      }
      placeholder={countriesLoading ? "Loading countries…" : "Not decided yet"}
      data={data}
      loading={countriesLoading}
      nothingFoundMessage={
        countryCreatable.canCreate
          ? "No matching country"
          : "No matching country. Ask an admin to add it."
      }
      clearable
      disabled={isLoading}
      {...form.getInputProps("target_country")}
      // The clearable select emits `null`, but the field is a plain `string`
      // (`""` means unset) — normalize so a cleared value round-trips instead
      // of tripping `z.string()`.
      onChange={(value) => {
        form.setFieldValue("target_country", value ?? "");
        onCountryChange?.(value ?? "");
      }}
      {...countryCreatable}
    />
  );
}

/** What they want to study and where: level, institution, program, field. */
export function StudyFields({ isLoading }: FieldGroupProps) {
  const { form } = useFormInstance<JourneyFormValues>();
  return (
    <>
      <Group grow align="flex-start">
        <TextInput
          label="Target institution"
          placeholder="University of Melbourne"
          disabled={isLoading}
          {...form.getInputProps("target_institution_name")}
        />
        <TextInput
          label="Target program"
          placeholder="Master of Data Science"
          disabled={isLoading}
          {...form.getInputProps("target_program_name")}
        />
      </Group>
      <Group grow align="flex-start">
        <Select
          label="Study level"
          placeholder="Not decided yet"
          data={STUDY_LEVEL_OPTIONS}
          clearable
          disabled={isLoading}
          {...form.getInputProps("study_level")}
          // Clearable Select emits `null`; the field is `StudyLevel | ""`.
          onChange={(value) => form.setFieldValue("study_level", value ?? "")}
        />
        <TextInput
          label="Field of study"
          placeholder="Computer Science"
          disabled={isLoading}
          {...form.getInputProps("field_of_study")}
        />
      </Group>
    </>
  );
}

export function TimingBudgetFields({ isLoading }: FieldGroupProps) {
  const { form } = useFormInstance<JourneyFormValues>();
  return (
    <>
      <TextInput
        label="Preferred intake"
        placeholder="Fall 2026"
        disabled={isLoading}
        {...form.getInputProps("preferred_intake")}
      />
      <Group grow align="flex-start">
        <NumberInput
          label="Approximate budget"
          placeholder="20000"
          min={0}
          disabled={isLoading}
          {...form.getInputProps("budget_amount")}
          // NumberInput emits "" when cleared; the field is `number | null`.
          onChange={(value) =>
            form.setFieldValue(
              "budget_amount",
              value === "" ? null : Number(value),
            )
          }
        />
        <TextInput
          label="Currency"
          placeholder="USD"
          maxLength={3}
          w={120}
          disabled={isLoading}
          {...form.getInputProps("budget_currency")}
        />
      </Group>
      <Switch
        label="Interested in scholarships"
        disabled={isLoading}
        {...form.getInputProps("scholarship_interest", { type: "checkbox" })}
      />
    </>
  );
}

export function NotesField({ isLoading }: FieldGroupProps) {
  const { form } = useFormInstance<JourneyFormValues>();
  return (
    <Textarea
      placeholder="Anything else worth recording about this journey"
      aria-label="Notes"
      autosize
      minRows={2}
      disabled={isLoading}
      {...form.getInputProps("notes")}
    />
  );
}
