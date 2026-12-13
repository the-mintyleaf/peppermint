"use client";

import { z } from "zod";
import {
  Button,
  CreatableSelect,
  NumberInput,
  Select,
  Stack,
  Switch,
  Textarea,
  TextInput,
} from "@peppermint/ui";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
// Concrete-file import, never the institutions barrel — cycle-safe (offers.api.ts precedent).
import {
  useCountries,
  useCreatableCountry,
} from "@/modules/admin/institutions/institutions.hooks";
import type { Country } from "@/modules/admin/institutions/institutions.types";
import { TEMPLATE_STATUS_OPTIONS } from "../checklists.labels";
import { toTemplateFormValues, toTemplateKey } from "./TemplateForm.utils";
import type {
  TemplateFormProps,
  TemplateFormValues,
} from "./TemplateForm.types";

const KEY_RE = /^[a-z0-9](?:[a-z0-9_-]{0,48}[a-z0-9])?$/;

const schema = z
  .object({
    key: z
      .string()
      .regex(
        KEY_RE,
        "Add some letters or numbers — the key is built from the label",
      ),
    label: z.string().min(1, "Required"),
    country: z.string().nullable(),
    is_default: z.boolean(),
  })
  .passthrough()
  .superRefine((v, ctx) => {
    if (v.is_default && !v.country) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["country"],
        message: "A default template must be scoped to a country",
      });
    }
  });

/**
 * Shared create + edit template form (`POST`/`PATCH /templates/`). `key` is
 * immutable once created (§7), so create never asks for it — it is derived from
 * the label as you type (`toTemplateKey`) and shown under the Label field, and
 * edit renders it disabled so the value stays visible. Publishing
 * (`status: "active"`) and retiring
 * (`status: "inactive"`) can also happen here via the Status select, though the
 * Template Detail page's dedicated Publish/Retire buttons are the primary path.
 */
export function TemplateForm({
  onSubmit,
  isLoading,
  initialValues,
  createDefaults,
}: TemplateFormProps) {
  const isEdit = Boolean(initialValues);
  // Create-only presets (e.g. the country, when started from a journey) —
  // edit always shows the record as it is.
  const initial = {
    ...toTemplateFormValues(initialValues),
    ...(isEdit ? {} : createDefaults),
  };

  return (
    <FormWrapper<TemplateFormValues>
      initial={initial}
      validation={[schema]}
      hasDirtCheck={isEdit}
      finalSubmitFn={async (values) => {
        onSubmit(values);
        return { ok: true };
      }}
    >
      <Stack gap="md" p="md">
        <TemplateFormFields isLoading={isLoading} isEdit={isEdit} />
        <SubmitButton isLoading={isLoading} isEdit={isEdit} />
      </Stack>
    </FormWrapper>
  );
}

/** The template form keys countries by id and labels them by name alone. */
function toCountryOption(country: Country) {
  return { value: country.id, label: country.name };
}

function TemplateFormFields({
  isLoading,
  isEdit,
}: {
  isLoading: boolean;
  isEdit: boolean;
}) {
  const { form } = useFormInstance<TemplateFormValues>();
  const { data: countries, isLoading: countriesLoading } = useCountries();
  const { creatableProps: countryCreatable } =
    useCreatableCountry(toCountryOption);

  const countryOptions = (countries ?? []).map(toCountryOption);

  const labelProps = form.getInputProps("label");
  const derivedKey = toTemplateKey(form.values.label);

  return (
    <>
      {isEdit ? (
        <TextInput
          label="Key"
          description="Immutable once created"
          disabled
          {...form.getInputProps("key")}
        />
      ) : null}
      <TextInput
        label="Label"
        placeholder="Australia — Default Requirements"
        description={
          isEdit
            ? undefined
            : derivedKey
              ? `Key: ${derivedKey}`
              : "The key is built from this label."
        }
        required
        disabled={isLoading}
        {...labelProps}
        onChange={(event) => {
          const next = event.currentTarget.value;
          form.setFieldValue("label", next);
          // Create never shows the key, so the label is the only thing writing it.
          if (!isEdit) form.setFieldValue("key", toTemplateKey(next));
        }}
        error={labelProps.error ?? (isEdit ? undefined : form.errors.key)}
      />
      <CreatableSelect
        label="Country"
        placeholder={
          countriesLoading ? "Loading countries…" : "General (no country)"
        }
        description={
          countryCreatable.canCreate
            ? "Leave blank for a general list, applied only manually. Type a new name to add a country."
            : "Leave blank for a general list, applied only manually"
        }
        data={countryOptions}
        loading={countriesLoading}
        nothingFoundMessage="No matching country"
        clearable
        disabled={isLoading || countriesLoading}
        {...form.getInputProps("country")}
        onChange={(value) => form.setFieldValue("country", value)}
        {...countryCreatable}
      />
      <Switch
        label="Default template for this country"
        description="The list this country's applicants automatically inherit — requires a country"
        disabled={isLoading || !form.values.country}
        checked={form.values.is_default}
        onChange={(event) =>
          form.setFieldValue("is_default", event.currentTarget.checked)
        }
      />
      <Select
        label="Status"
        description="Active is the only status a journey inherits from"
        data={TEMPLATE_STATUS_OPTIONS}
        allowDeselect={false}
        disabled={isLoading}
        {...form.getInputProps("status")}
      />
      <Textarea
        label="Status note"
        placeholder="Optional context for the current status"
        autosize
        minRows={2}
        disabled={isLoading}
        {...form.getInputProps("status_note")}
      />
      <NumberInput
        label="Display order"
        description="Lower numbers show first"
        min={0}
        allowDecimal={false}
        disabled={isLoading}
        value={form.values.display_order}
        onChange={(value) =>
          form.setFieldValue("display_order", value === "" ? "" : Number(value))
        }
      />
      <Textarea
        label="Description"
        placeholder="What this list is for"
        autosize
        minRows={2}
        disabled={isLoading}
        {...form.getInputProps("description")}
      />
      <Textarea
        label="Notes"
        placeholder="Internal notes"
        autosize
        minRows={2}
        disabled={isLoading}
        {...form.getInputProps("notes")}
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
      {isEdit ? "Save changes" : "Create template"}
    </Button>
  );
}
