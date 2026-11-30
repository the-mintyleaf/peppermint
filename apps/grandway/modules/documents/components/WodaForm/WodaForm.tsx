"use client";

import { Fragment, type ReactNode, useId, useMemo } from "react";
import {
  Autocomplete,
  Badge,
  Button,
  DateInput,
  Input,
  NumberInput,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Switch,
  TextInput,
  Textarea,
  useForm,
} from "@peppermint/ui";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import { FormSection } from "@/components/FormSection";
import { bindClipboardFields } from "@/modules/admin/clipboard";
import type {
  Document,
  DocumentContent,
  DocumentFormProps,
} from "../../documents.types";
import {
  applyIncomeMaster,
  withIncomeLink,
  withoutIncomeLink,
} from "../../utils/wodaIncomeSync";
import {
  IncomeMasterNote,
  IncomeSyncBanner,
  confirmOpenMaster,
} from "../IncomeSyncBanner";
import type {
  WodaField,
  WodaFormSchema,
  WodaSelectOption,
} from "../../utils/wodaFormSchema";
import { OccupationsField } from "./OccupationsField";
import { useWodaIncomeSync } from "./WodaForm.hooks";
import type {
  CreateSchemaFormOptions,
  SchemaFormComponent,
  WodaFormProps,
} from "./WodaForm.types";

type WodaFormValues = Record<string, unknown>;

/** Every field in the schema, flattened — used to build defaults and validation once. */
function collectFields(schema: WodaFormProps["schema"]): WodaField[] {
  return schema.sections.flatMap((section) => section.fields);
}

/** Coerce any raw value into a finite number (empty/NaN → 0). */
function toFiniteNumber(raw: unknown): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

/** Control-appropriate empty value for a field with no explicit default. */
function emptyValue(field: WodaField): unknown {
  if (field.defaultValue !== undefined) return field.defaultValue;
  switch (field.control) {
    case "occupations":
      return [];
    case "number":
      return 0;
    case "switch":
      return false;
    default:
      return "";
  }
}

/** Normalize a raw content value into the shape the control expects. */
function coerceValue(field: WodaField, raw: unknown): unknown {
  switch (field.control) {
    case "occupations":
      return Array.isArray(raw) ? raw : [];
    case "number":
      return toFiniteNumber(raw);
    case "switch":
      return Boolean(raw);
    default:
      return raw ?? "";
  }
}

/**
 * Coerce number-bearing values back to numbers before submit. Mantine `NumberInput`
 * yields `""` when a field is cleared, and the templates call `.toFixed`/arithmetic on
 * these values — so an empty string would crash the render or concatenate into totals.
 */
function normalizeForSubmit(
  fields: WodaField[],
  values: WodaFormValues,
): WodaFormValues {
  const out: WodaFormValues = { ...values };
  for (const field of fields) {
    if (field.control === "number") {
      out[field.name] = toFiniteNumber(out[field.name]);
    } else if (field.control === "occupations") {
      const numberKeys = (field.occupationColumns ?? [])
        .filter((col) => col.type === "number")
        .map((col) => col.key);
      const rows = Array.isArray(out[field.name])
        ? (out[field.name] as Record<string, unknown>[])
        : [];
      out[field.name] = rows.map((row) => {
        const next = { ...row };
        for (const key of numberKeys) next[key] = toFiniteNumber(next[key]);
        return next;
      });
    }
  }
  return out;
}

/** Required-field validator that respects each control's notion of "empty". */
function requiredValidator(
  field: WodaField,
): (value: unknown) => string | null {
  const message = `${field.label} is required`;
  return (value) => {
    switch (field.control) {
      case "number":
        // 0 is a valid answer; only an unset/empty value fails.
        return value === "" || value === null || value === undefined
          ? message
          : null;
      case "switch":
        return value ? null : message;
      case "occupations":
        return Array.isArray(value) && value.length > 0 ? null : message;
      default:
        return !value || (typeof value === "string" && !value.trim())
          ? message
          : null;
    }
  };
}

function segmentedData(
  options: (string | WodaSelectOption)[] = [],
): { label: string; value: string }[] {
  return options.map((opt) =>
    typeof opt === "string" ? { label: opt, value: opt } : opt,
  );
}

function comboboxData(options: (string | WodaSelectOption)[] = []): string[] {
  return options.map((opt) => (typeof opt === "string" ? opt : opt.value));
}

function fieldLabel(field: WodaField): string {
  return field.optional ? `${field.label} (optional)` : field.label;
}

/**
 * Schema-driven renderer for every WODA create/edit form. Picks the right control per
 * field, groups fields into accessible `FormSection` sections, pairs half-width fields onto
 * one row, and merges saved `initialContent` over the schema defaults so editing an
 * existing document opens prefilled (the old factory opened blank and discarded values).
 */
export function WodaForm(props: WodaFormProps) {
  const {
    schema,
    initialContent,
    onSubmit,
    isLoading,
    clipboardFamily = "woda",
    documentType,
  } = props;

  const fields = useMemo(() => collectFields(schema), [schema]);
  const sync = useWodaIncomeSync(documentType);
  const syncChipPrefix = useId();

  const initialValues = useMemo<WodaFormValues>(() => {
    const values: WodaFormValues = {};
    for (const field of fields) values[field.name] = emptyValue(field);
    const saved = (initialContent ?? {}) as WodaFormValues;
    const existing = schema.migrate ? schema.migrate(saved) : saved;
    // Preserve any passthrough keys not owned by the schema (headerProps, and the
    // reference/dispatch numbers the Customizations panel edits) — the submit
    // sends them back unchanged, so an Edit-fields save never drops them.
    Object.assign(values, existing);
    // A linked Tax clearance / Occupation / … opens with Annual income's values.
    Object.assign(values, sync.seedInitialValues(values));
    for (const field of fields) {
      values[field.name] = coerceValue(field, values[field.name]);
    }
    return values;
    // initialContent is read once at mount, matching the sibling document forms.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const form = useForm<WodaFormValues>({
    mode: "controlled",
    initialValues,
    validate: Object.fromEntries(
      fields
        .filter((field) => field.required)
        .map((field) => [field.name, requiredValidator(field)]),
    ),
  });

  // The saved-snippets button, as the right section of EVERY text / textarea field
  // (never number, date, combobox, segmented or switch). Key: the schema's explicit
  // `clipboardKey` when it names one (registered, shared across families), else
  // derived as `<clipboardFamily>.<field name>`. Inserts through the form, so the
  // value is dirty-tracked and validated like typed text.
  const clip = bindClipboardFields(form, {
    family: clipboardFamily,
    disabled: isLoading,
  });
  // A linked follower's shared fields: read-only (never disabled, so they keep
  // full contrast and stay focusable), filled, no asterisk, no snippets button,
  // described by their section's "From Annual income" chip.
  const lockedFields = sync.lockedFields(form.values);
  const lockedColumns = sync.lockedColumns(form.values);
  // An id token: no whitespace (section titles have spaces).
  const sectionChipId = (sectionTitle: string) =>
    `${syncChipPrefix}-${sectionTitle.replace(/[^A-Za-z0-9_-]+/g, "-")}`;
  const fieldSection = new Map(
    schema.sections.flatMap((section) =>
      section.fields.map((field) => [field.name, section.title] as const),
    ),
  );
  const lockProps = (field: WodaField) =>
    lockedFields.has(field.name)
      ? {
          readOnly: true,
          variant: "filled" as const,
          required: false,
          "aria-describedby": sectionChipId(fieldSection.get(field.name) ?? ""),
        }
      : {};
  const clipboardSection = (field: WodaField) =>
    lockedFields.has(field.name)
      ? {}
      : clip(field.name, field.label, {
          clipboardKey: field.clipboardKey,
          multiline: field.control === "textarea",
        });

  const renderControl = (field: WodaField): ReactNode => {
    const disabled = isLoading;
    const label = fieldLabel(field);

    switch (field.control) {
      case "textarea":
        return (
          <Textarea
            label={label}
            autosize
            minRows={2}
            placeholder={field.placeholder}
            description={field.description}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
            {...clipboardSection(field)}
          />
        );
      case "number":
        return (
          <NumberInput
            label={label}
            hideControls
            min={field.min ?? 0}
            max={field.max}
            decimalScale={field.decimalScale}
            prefix={field.prefix}
            suffix={field.suffix}
            thousandSeparator={field.thousandSeparator ? "," : undefined}
            placeholder={field.placeholder}
            description={field.description}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
          />
        );
      case "combobox":
        return (
          <Autocomplete
            label={label}
            data={comboboxData(field.options)}
            placeholder={field.placeholder}
            description={field.description}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
          />
        );
      case "segmented": {
        // Input.Wrapper renders the accessible label/description/error; the group gets
        // its name via aria-label. Only value/onChange are forwarded — spreading the full
        // getInputProps would leak `error` onto the DOM and SegmentedControl shows none.
        const inputProps = form.getInputProps(field.name);
        return (
          <Input.Wrapper
            label={label}
            required={field.required}
            description={field.description}
            error={inputProps.error}
          >
            <SegmentedControl
              fullWidth
              mt={4}
              data={segmentedData(field.options)}
              disabled={disabled}
              readOnly={lockedFields.has(field.name)}
              aria-label={label}
              value={(inputProps.value as string) ?? ""}
              onChange={inputProps.onChange}
            />
          </Input.Wrapper>
        );
      }
      case "switch":
        return (
          <Switch
            label={label}
            description={field.description}
            disabled={disabled}
            {...form.getInputProps(field.name, { type: "checkbox" })}
          />
        );
      case "date-ad":
        return (
          <DateInput
            label={label}
            valueFormat="YYYY-MM-DD"
            clearable
            placeholder={field.placeholder}
            description={field.description}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
          />
        );
      case "date-bs":
        return (
          <TextInput
            label={label}
            placeholder={field.placeholder ?? "2081-04-15"}
            description={field.description ?? "Bikram Sambat (B.S.)"}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
          />
        );
      case "occupations":
        return (
          <OccupationsField
            form={form}
            name={field.name}
            label={label}
            description={field.description}
            columns={field.occupationColumns ?? []}
            emptyText={field.emptyText}
            disabled={disabled}
            lockedColumns={lockedFields.has(field.name) ? lockedColumns : []}
          />
        );
      default:
        return (
          <TextInput
            label={label}
            placeholder={field.placeholder}
            description={field.description}
            required={field.required}
            disabled={disabled}
            {...form.getInputProps(field.name)}
            {...lockProps(field)}
            {...clipboardSection(field)}
          />
        );
    }
  };

  // Greedily group consecutive half-width (pairs) or third-width (triples)
  // fields onto one responsive row.
  const rowSpan = (field: WodaField): number => {
    if (field.third) return 3;
    return field.half ? 2 : 1;
  };

  const renderFields = (sectionFields: WodaField[]): ReactNode[] => {
    const rows: ReactNode[] = [];
    for (let i = 0; i < sectionFields.length; i += 1) {
      const field = sectionFields[i];
      const span = rowSpan(field);
      const group = sectionFields.slice(i, i + span);
      if (
        span > 1 &&
        group.length === span &&
        group.every((f) => rowSpan(f) === span)
      ) {
        rows.push(
          <SimpleGrid
            key={field.name}
            cols={{ base: 1, sm: span }}
            spacing="sm"
          >
            {group.map((f) => (
              <Fragment key={f.name}>{renderControl(f)}</Fragment>
            ))}
          </SimpleGrid>,
        );
        i += span - 1;
        continue;
      }
      rows.push(<div key={field.name}>{renderControl(field)}</div>);
    }
    return rows;
  };

  const submitValues = (values: WodaFormValues) =>
    onSubmit(normalizeForSubmit(fields, values) as DocumentContent);
  const handleSubmit = form.onSubmit((values) => {
    void submitValues(values);
  });

  // "Edit in Annual income": go to the master's fields, saving or dropping
  // this letter's edits first when there are any.
  const openMaster = (master: Document) => {
    if (!form.isDirty()) {
      sync.openDocument(master);
      return;
    }
    confirmOpenMaster({
      letterLabel: sync.letterLabel,
      onDiscard: () => sync.openDocument(master),
      onSave: () => {
        if (form.validate().hasErrors) return;
        Promise.resolve(submitValues(form.getValues())).then(
          () => sync.openDocument(master),
          () => undefined, // refused: the editor said why; stay here
        );
      },
    });
  };

  const followerCount = sync.followers.length;
  const submitLabel =
    followerCount > 0
      ? `Save and update ${followerCount} ${followerCount === 1 ? "letter" : "letters"}`
      : (schema.submitLabel ?? "Create Document");

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="lg" p="md">
        {sync.role === "follower" && documentType ? (
          <IncomeSyncBanner
            documentType={documentType}
            values={form.values}
            documents={sync.documents}
            fieldLabels={Object.fromEntries(
              fields.map((field) => [field.name, field.label]),
            )}
            disabled={isLoading}
            onLink={(master) =>
              form.setValues(
                withIncomeLink(
                  applyIncomeMaster(
                    documentType,
                    form.getValues() as DocumentContent,
                    master.content,
                  ),
                  master.id,
                ) as WodaFormValues,
              )
            }
            onUnlink={() =>
              form.setValues(
                withoutIncomeLink(
                  form.getValues() as DocumentContent,
                ) as WodaFormValues,
              )
            }
            onEditMaster={openMaster}
          />
        ) : null}
        {sync.role === "master" ? (
          <IncomeMasterNote followers={sync.followers} />
        ) : null}
        {schema.sections.map((section) => (
          <FormSection
            key={section.title}
            title={section.title}
            description={section.description}
            actions={
              section.fields.some((field) => lockedFields.has(field.name)) ? (
                <Badge
                  id={sectionChipId(section.title)}
                  variant="light"
                  color="gray"
                  leftSection={<LockSimpleIcon size={12} aria-hidden />}
                >
                  From Annual income
                </Badge>
              ) : undefined
            }
          >
            {renderFields(section.fields)}
          </FormSection>
        ))}
        <Button type="submit" loading={isLoading} fullWidth>
          {submitLabel}
        </Button>
      </Stack>
    </form>
  );
}

/**
 * A document type's form: `WodaForm` over one fixed schema, with that schema
 * attached as `formSchema` so the registry can expose it to the quick-create
 * prefill (`DocumentTypeConfig.formSchema`).
 */
export function createSchemaForm(
  schema: WodaFormSchema,
  {
    displayName,
    transformSubmit,
    clipboardFamily,
    documentType,
  }: CreateSchemaFormOptions,
): SchemaFormComponent {
  function SchemaForm({ onSubmit, ...props }: DocumentFormProps) {
    return (
      <WodaForm
        schema={schema}
        clipboardFamily={clipboardFamily}
        documentType={documentType}
        onSubmit={(content) =>
          onSubmit(transformSubmit ? transformSubmit(content) : content)
        }
        {...props}
      />
    );
  }
  return Object.assign(SchemaForm, { displayName, formSchema: schema });
}
