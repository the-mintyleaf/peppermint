"use client";

import { useState } from "react";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
import type { ModalFormComponentProps } from "@peppermint/admin";
import {
  Button,
  Group,
  NumberInput,
  CreatableSelect,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
} from "@peppermint/ui";
import { useDebounce } from "@peppermint/utils";
import { FormSection } from "@/components/FormSection";
import { ManageLink } from "@/components/ManageLink";
import { useCapabilities } from "@/config/access";
import { z } from "zod";
// Concrete-file import, not the `applicants` barrel — that barrel's
// `ApplicantDetail.tsx` pulls in this module's own `ApplicantJourneysPanel`,
// which needs this form; importing the barrel here would close that cycle.
import {
  useApplicantDetail,
  useApplicantList,
} from "@/modules/admin/applicants/applicants.hooks";
// Same concrete-file convention — never the `institutions` barrel.
import {
  useCountries,
  useCreatableCountry,
} from "@/modules/admin/institutions/institutions.hooks";
import type { Country } from "@/modules/admin/institutions/institutions.types";
import type {
  ApplicantJourney,
  ApplicantJourneyDetail,
  JourneyUpdatePayload,
} from "../applicantJourneys.types";
import type { JourneyFormValues } from "./JourneyForm.types";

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

const INITIAL: JourneyFormValues = {
  applicant: "",
  target_country: "",
  target_institution_name: "",
  target_program_name: "",
  study_level: "",
  field_of_study: "",
  preferred_intake: "",
  budget_amount: null,
  budget_currency: "",
  scholarship_interest: false,
  notes: "",
};

function toFormValues(
  record?: Partial<ApplicantJourneyDetail>,
  presetApplicantId?: string,
): JourneyFormValues {
  if (!record) {
    return { ...INITIAL, applicant: presetApplicantId ?? "" };
  }
  return {
    applicant: record.applicant?.id ?? "",
    target_country: record.target_country ?? "",
    target_institution_name: record.target_institution_name ?? "",
    target_program_name: record.target_program_name ?? "",
    study_level: record.study_level ?? "",
    field_of_study: record.field_of_study ?? "",
    preferred_intake: record.preferred_intake ?? "",
    budget_amount:
      record.budget_amount != null ? Number(record.budget_amount) : null,
    budget_currency: record.budget_currency ?? "",
    scholarship_interest: record.scholarship_interest ?? false,
    notes: record.notes ?? "",
  };
}

/**
 * `applicant`/`target_country`/etc. map 1:1 onto the create/update request
 * body (INTEGRATION.md §7) — trimmed strings, uppercased currency code, same
 * convention `leadManagement`'s `LeadForm` uses. Exported so
 * `JourneyWorklist`'s `onCreateApi`/`onEditApi` can turn `JourneyFormValues`
 * into the two API payload shapes without duplicating this mapping.
 */
export function toJourneyPayload(values: JourneyFormValues) {
  return {
    applicant: values.applicant,
    target_country: values.target_country.trim(),
    target_institution_name: values.target_institution_name.trim(),
    target_program_name: values.target_program_name.trim(),
    study_level: values.study_level,
    field_of_study: values.field_of_study.trim(),
    preferred_intake: values.preferred_intake.trim(),
    // Decimal string, not a number — the backend's `budget_amount` is a
    // DecimalField and the read model already returns it as a string
    // (INTEGRATION.md §4); sending a JS number risks float precision loss.
    budget_amount:
      values.budget_amount != null ? String(values.budget_amount) : null,
    budget_currency: values.budget_currency.trim().toUpperCase(),
    scholarship_interest: values.scholarship_interest,
    notes: values.notes.trim(),
  };
}

/**
 * `applicant` is immutable once a journey exists — the update payload drops it
 * rather than sending a field the backend refuses. Shared by every edit path
 * (the worklist's `onEditApi` and the applicant profile's Journeys tab) so
 * only one of them can ever be wrong.
 */
export function toJourneyUpdatePayload(
  values: JourneyFormValues,
): JourneyUpdatePayload {
  const { applicant, ...rest } = toJourneyPayload(values);
  void applicant;
  return rest;
}

const journeySchema = z.object({
  applicant: z.string().min(1, "Select an applicant"),
  target_country: z.string(),
  target_institution_name: z.string(),
  target_program_name: z.string(),
  study_level: z.string(),
  field_of_study: z.string(),
  preferred_intake: z.string(),
  budget_amount: z.number().min(0).nullable(),
  budget_currency: z.string().max(3, "3-letter code, e.g. USD"),
  scholarship_interest: z.boolean(),
  notes: z.string(),
});

export interface JourneyFormProps extends ModalFormComponentProps<
  ApplicantJourneyDetail,
  JourneyFormValues
> {
  /**
   * When provided, the applicant picker is hidden and the value is locked to
   * this id — for opening the form from a context that already knows the
   * applicant. Used by `ApplicantJourneysPanel`'s "New journey" button on
   * Applicant Detail.
   */
  applicantId?: string;
}

/**
 * Shared create+edit form (`POST`/`PATCH /api/v1/journeys/`). "Nothing
 * required beyond the applicant" (`CONCEPT.md` "New Journey Form") — every
 * other field is optional, so only `applicant` carries a Zod message. No
 * `stage` field (never writable here — moves only through the dedicated
 * lifecycle actions).
 */
export function JourneyForm({
  onSubmit,
  isLoading,
  initialValues,
  applicantId,
}: JourneyFormProps) {
  const isEdit = Boolean(initialValues);
  const initial = toFormValues(initialValues, applicantId);

  return (
    <FormWrapper<JourneyFormValues>
      initial={initial}
      validation={[journeySchema]}
      finalSubmitFn={async (values) => {
        onSubmit(values);
        return { ok: true };
      }}
    >
      <Stack gap="md" p="md">
        <Fields
          isLoading={isLoading}
          isEdit={isEdit}
          applicantId={applicantId}
          existingApplicant={initialValues?.applicant}
        />
        <SubmitButton isLoading={isLoading} isEdit={isEdit} />
      </Stack>
    </FormWrapper>
  );
}

interface FieldsProps {
  isLoading: boolean;
  isEdit: boolean;
  applicantId?: string;
  existingApplicant?: ApplicantJourney["applicant"];
}

function Fields({
  isLoading,
  isEdit,
  applicantId,
  existingApplicant,
}: FieldsProps) {
  return (
    <>
      <ApplicantField
        isLoading={isLoading}
        isEdit={isEdit}
        applicantId={applicantId}
        existingApplicant={existingApplicant}
      />

      <FormSection title="Destination & level">
        <DestinationLevelFields isLoading={isLoading} />
      </FormSection>

      <FormSection title="Timing & budget">
        <TimingBudgetFields isLoading={isLoading} />
      </FormSection>

      <FormSection title="Notes (optional)">
        <NotesField isLoading={isLoading} />
      </FormSection>
    </>
  );
}

function NotesField({ isLoading }: { isLoading: boolean }) {
  const { form } = useFormInstance<JourneyFormValues>();
  return (
    <Textarea
      placeholder="Anything else worth recording about this objective"
      autosize
      minRows={2}
      disabled={isLoading}
      {...form.getInputProps("notes")}
    />
  );
}

/**
 * The worklist tabs journeys by country, and `GET /journeys/?target_country=` is a
 * partial-match on whatever string was stored — so the value has to come from the
 * countries reference list rather than being typed, or a journey lands under no tab.
 *
 * Only usable countries are offered, but a value already on the record is always kept
 * selectable: journeys predating this picker hold free text, and a country can be
 * retired after the fact. Either way the option has to exist or the Select would render
 * blank and quietly rewrite the field on the next save.
 */
/** The journey stores the country's NAME (not its id), so options are keyed by name. */
function countryNameOption(country: Country) {
  return { value: country.name, label: country.name };
}

function TargetCountryField({ isLoading }: { isLoading: boolean }) {
  const { form } = useFormInstance<JourneyFormValues>();
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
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

  return (
    <CreatableSelect
      label="Target country"
      placeholder={countriesLoading ? "Loading countries…" : "Not decided yet"}
      description={
        countryCreatable.canCreate
          ? "Type a new name to add a country you don't see."
          : undefined
      }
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
      onChange={(value) => form.setFieldValue("target_country", value ?? "")}
      {...countryCreatable}
    />
  );
}

function DestinationLevelFields({ isLoading }: { isLoading: boolean }) {
  const { form } = useFormInstance<JourneyFormValues>();
  return (
    <>
      <Group grow align="flex-start">
        <TargetCountryField isLoading={isLoading} />
        <Select
          label="Study level"
          placeholder="Not decided yet"
          data={STUDY_LEVEL_OPTIONS}
          clearable
          disabled={isLoading}
          {...form.getInputProps("study_level")}
          // Mantine's clearable Select emits `null`, but the field is a
          // plain `StudyLevel | ""` (`""` means unset) — normalize so a
          // cleared value round-trips instead of tripping `z.string()`.
          onChange={(value) => form.setFieldValue("study_level", value ?? "")}
        />
      </Group>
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
      <TextInput
        label="Field of study"
        placeholder="Computer Science"
        disabled={isLoading}
        {...form.getInputProps("field_of_study")}
      />
    </>
  );
}

function TimingBudgetFields({ isLoading }: { isLoading: boolean }) {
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
          // Mantine's NumberInput emits "" when cleared, but the field is
          // `number | null` — normalize so clearing a previously entered
          // budget round-trips instead of tripping `z.number()`.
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

function SubmitButton({
  isLoading,
  isEdit,
}: {
  isLoading: boolean;
  isEdit: boolean;
}) {
  const { handleSubmit, isLoading: submitting } = useFormControls();
  return (
    <Button onClick={handleSubmit} loading={isLoading || submitting} fullWidth>
      {isEdit ? "Save changes" : "Add journey"}
    </Button>
  );
}

// ── Applicant field ──────────────────────────────────────────────────────────
//
// FLOWS.md "Work an objective forward": "The applicant cannot be changed here
// — no person picker on the edit form." So edit mode never shows a picker,
// only a locked, read-only field. Create mode shows either a locked field
// (when `applicantId` is preset by the caller) or a live search picker.

// Never returns `undefined` — a searchable Mantine `Select` calls
// `.toLowerCase()` on every option label while filtering, so an applicant
// arriving without a name (backend payload drift) must degrade to a readable
// fallback instead of white-screening the whole form.
function applicantLabel(a: { full_name?: string | null }) {
  return a.full_name || "Unnamed applicant";
}

function ApplicantField({
  isLoading,
  isEdit,
  applicantId,
  existingApplicant,
}: FieldsProps) {
  const { form } = useFormInstance<JourneyFormValues>();

  if (isEdit) {
    const label = existingApplicant?.full_name || form.values.applicant;
    return (
      <TextInput
        label="Applicant"
        description="Not changeable after a journey is created"
        value={label}
        disabled
      />
    );
  }

  if (applicantId) {
    return <PresetApplicantField applicantId={applicantId} />;
  }

  return <ApplicantSearchField isLoading={isLoading} />;
}

function PresetApplicantField({ applicantId }: { applicantId: string }) {
  const { data } = useApplicantDetail(applicantId);

  return (
    <TextInput
      label="Applicant"
      description="This journey is being added for this applicant"
      value={data ? applicantLabel(data) : applicantId}
      disabled
    />
  );
}

function ApplicantSearchField({ isLoading }: { isLoading: boolean }) {
  const { form } = useFormInstance<JourneyFormValues>();
  const caps = useCapabilities();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  const trimmed = debouncedSearch.trim();

  // The label shown once a value is picked is tracked independently of the
  // live search — re-searching on the picked name (a prior version did this)
  // can come back without that exact row (diacritic/script mismatch, a
  // better-ranked namesake), leaving the Select looking blank despite
  // `form.values.applicant` being set correctly underneath.
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const { data, isFetching } = useApplicantList(
    { page: 1, pageSize: 20, search: trimmed, sort: [], filters: {} },
    trimmed.length >= 2,
  );
  const options = (data?.data ?? []).map((a) => ({
    value: a.id,
    label: applicantLabel(a),
  }));
  const selectData =
    selectedLabel && form.values.applicant
      ? [
          { value: form.values.applicant, label: selectedLabel },
          ...options.filter((o) => o.value !== form.values.applicant),
        ]
      : options;

  return (
    <Stack gap={4}>
      <Select
        label="Applicant"
        placeholder="Search by name"
        description={
          <>
            Who is pursuing this objective?
            {caps.applicantCreate ? (
              <>
                {" "}
                <ManageLink href="/admin/applicants/new">
                  Add an applicant
                </ManageLink>
              </>
            ) : null}
          </>
        }
        required
        searchable
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        data={selectData}
        nothingFoundMessage={
          trimmed.length < 2
            ? "Type at least 2 characters"
            : isFetching
              ? "Searching…"
              : "No matches"
        }
        disabled={isLoading}
        {...form.getInputProps("applicant")}
        onChange={(value) => {
          form.setFieldValue("applicant", value ?? "");
          const selected = options.find((o) => o.value === value);
          setSelectedLabel(selected?.label ?? null);
        }}
      />
      <Text size="xs" c="dimmed">
        Only the applicant is required — everything else can be filled in later.
      </Text>
    </Stack>
  );
}
