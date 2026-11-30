"use client";

import { useMemo, useState } from "react";
import { CreatableSelect, Group, Select, TextInput } from "@peppermint/ui";
import type { CreatableSelectOption } from "@peppermint/ui";
import { useFormInstance } from "@peppermint/admin";

import { useCurrentUser } from "@/modules/admin/authenticate/_shared/useCurrentUser";

import { InstitutionQuickCreate } from "../../../components/InstitutionQuickCreate";
import { QUALIFICATION_LEVEL_OPTIONS } from "../../../institutions.constants";
import {
  useCreatableCampus,
  useCreatableField,
  useFields,
  useInstitutionCampuses,
  useInstitutions,
} from "../../../institutions.hooks";
import type {
  Campus,
  Field,
  Institution,
  ProgramFormValues,
} from "../../../institutions.types";

interface ProgramCoreFieldsProps {
  disabled: boolean;
  /** Edit mode — `institution` is immutable, so the picker is read-only. */
  institutionLocked: boolean;
}

const toInstitutionOption = (i: Institution): CreatableSelectOption => ({
  value: i.id,
  label: i.name,
});
const toFieldOption = (f: Field): CreatableSelectOption => ({
  value: f.id,
  label: f.name,
});
const toCampusOption = (c: Campus): CreatableSelectOption => ({
  value: c.id,
  label: c.name,
});

export function ProgramCoreFields({
  disabled,
  institutionLocked,
}: ProgramCoreFieldsProps) {
  const { form } = useFormInstance<ProgramFormValues>();
  const { authorityType } = useCurrentUser();
  const { data: institutions = [], isLoading: institutionsLoading } =
    useInstitutions();
  const { data: fields = [], isLoading: fieldsLoading } = useFields();
  const selectedInstitution = form.values.institution || null;
  const { data: campuses = [] } = useInstitutionCampuses(selectedInstitution);
  const { creatableProps: fieldCreatable } = useCreatableField(toFieldOption);
  const { creatableProps: campusCreatable, isCreating: isCreatingCampus } =
    useCreatableCampus(selectedInstitution, toCampusOption);
  // The name typed into the institution picker while its create panel is open.
  const [newInstitutionName, setNewInstitutionName] = useState<string | null>(
    null,
  );
  // Held until the refetched list has it, so the field never shows it blank.
  const [justCreated, setJustCreated] = useState<Institution | null>(null);

  const canCreateInstitution = authorityType === "admin" && !institutionLocked;

  const institutionOptions = useMemo(() => {
    const options = institutions.map(toInstitutionOption);
    return justCreated && !institutions.some((i) => i.id === justCreated.id)
      ? [...options, toInstitutionOption(justCreated)]
      : options;
  }, [institutions, justCreated]);
  const fieldOptions = useMemo(
    () => fields.filter((f) => f.is_active).map(toFieldOption),
    [fields],
  );
  const campusOptions = useMemo(() => campuses.map(toCampusOption), [campuses]);

  const selectInstitution = (value: string | null) => {
    form.setFieldValue("institution", value ?? "");
    // A campus must belong to the chosen institution — clear a stale pick.
    form.setFieldValue("campus", null);
  };

  return (
    <>
      <CreatableSelect
        label="Institution"
        placeholder="Pick an institution"
        data={institutionOptions}
        loading={institutionsLoading}
        required
        // Locked while a campus is being added to the current institution, so the
        // new campus can't land on a different one.
        disabled={
          disabled ||
          institutionLocked ||
          newInstitutionName !== null ||
          isCreatingCampus
        }
        description={
          institutionLocked
            ? "Can't be changed after creation."
            : canCreateInstitution
              ? "Type a new name to add an institution you don't see."
              : undefined
        }
        nothingFoundMessage="No matching institution"
        value={form.values.institution || null}
        error={form.errors.institution}
        onChange={selectInstitution}
        canCreate={canCreateInstitution}
        createLabel={(query) => `Add "${query.trim()}" as a new institution`}
        createHint={() => "Opens a short form below: name and country"}
        // Not a one-field create: it opens the panel below and selects the
        // institution itself once the panel adds it.
        onCreate={async (query) => {
          setNewInstitutionName(query.trim());
          return null;
        }}
      />
      {newInstitutionName !== null ? (
        <InstitutionQuickCreate
          initialName={newInstitutionName}
          disabled={disabled}
          onCancel={() => setNewInstitutionName(null)}
          onCreated={(institution) => {
            setJustCreated(institution);
            setNewInstitutionName(null);
            selectInstitution(institution.id);
          }}
        />
      ) : null}
      <Group grow align="flex-start">
        <CreatableSelect
          label="Field"
          placeholder="Pick a field"
          data={fieldOptions}
          loading={fieldsLoading}
          nothingFoundMessage={
            fieldCreatable.canCreate
              ? "No matching field"
              : "No matching field. Ask an admin to add it."
          }
          required
          disabled={disabled}
          {...form.getInputProps("field")}
          {...fieldCreatable}
        />
        <Select
          label="Qualification level"
          placeholder="Pick a level"
          data={QUALIFICATION_LEVEL_OPTIONS}
          required
          disabled={disabled}
          {...form.getInputProps("qualification_level")}
        />
      </Group>
      <TextInput
        label="Title"
        placeholder="Bachelor of Information Technology"
        required
        disabled={disabled}
        {...form.getInputProps("title")}
      />
      <CreatableSelect
        label="Campus"
        placeholder={
          selectedInstitution
            ? "Optional — a campus of this institution"
            : "Pick an institution first"
        }
        description={
          campusCreatable.canCreate
            ? "Type a new name to add a campus of this institution."
            : undefined
        }
        data={campusOptions}
        nothingFoundMessage="No matching campus"
        clearable
        disabled={disabled || !selectedInstitution}
        value={form.values.campus}
        error={form.errors.campus}
        onChange={(value) => form.setFieldValue("campus", value)}
        {...campusCreatable}
      />
    </>
  );
}
