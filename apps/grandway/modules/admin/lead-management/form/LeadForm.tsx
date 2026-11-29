"use client";

import { useEffect, useRef, useState } from "react";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
import type { ModalFormComponentProps } from "@peppermint/admin";
import { Button, CreatableSelect, Stack, TextInput } from "@peppermint/ui";
import {
  referenceEntryOption,
  useCreatableLeadSource,
  useLeadSources,
} from "../leadManagement.hooks";
import { useLeadAccess } from "../leadAccess.hooks";
import type {
  LeadBoardRow,
  LeadCreatePayload,
  LeadSource,
} from "../leadManagement.types";
import { AcademicBackgroundSection } from "./AcademicBackgroundSection";
import { ContactNumbersField } from "./ContactNumbersField";
import { LanguageSection } from "./LanguageSection";
import { useLeadFormSubmitError } from "./LeadForm.context";
import { buildLeadSchema } from "./LeadForm.schema";
import type { LeadFormValues } from "./LeadForm.types";
import {
  applyLeadServerErrors,
  toLeadFormValues,
  toLeadPayload,
} from "./LeadForm.utils";
import { StudyInterestSection } from "./StudyInterestSection";

/**
 * Shared create+edit form (`POST`/`PATCH /api/v1/leads/`,
 * `docs/backend/lead-management/INTEGRATION.md` §7). No `stage` field —
 * never writable here; stage moves only through the dedicated lifecycle
 * actions. Same field set both times, so one component serves both
 * `createFormComponent` and `editFormComponent`.
 *
 * Sections, in the order a call goes: who they are (identity, source,
 * contact) → what they want to study → what they have already studied →
 * English tests. Everything after contact is optional preliminary detail.
 */
export function LeadForm({
  onSubmit,
  isLoading,
  initialValues,
}: ModalFormComponentProps<LeadBoardRow, LeadCreatePayload>) {
  const { data: sources = [], isLoading: sourcesLoading } = useLeadSources();
  const initial = toLeadFormValues(initialValues);
  const schema = buildLeadSchema(sources);
  const hadExistingStudyInterest = Boolean(initialValues?.study_interest);
  const isEdit = Boolean(initialValues);

  return (
    <FormWrapper<LeadFormValues>
      initial={initial}
      validation={[schema]}
      finalSubmitFn={async (values) => {
        // `FormWrapper` freezes its `validation` schemas at mount, so if
        // `sources` was still loading then, the zod-level requires_detail
        // check above can be stale — this re-checks against the *live*
        // `sources` closure (finalSubmitFn itself isn't frozen) as the
        // authoritative gate.
        const selectedSource = sources.find((s) => s.id === values.source);
        if (selectedSource?.requires_detail && !values.source_detail.trim()) {
          return {
            ok: false,
            message: "This lead source requires a short description.",
          };
        }
        onSubmit(toLeadPayload(values, { hadExistingStudyInterest, isEdit }));
        return { ok: true };
      }}
    >
      <Stack gap="md" p="md">
        <ServerErrorsBridge />
        <Fields
          sources={sources}
          sourcesLoading={sourcesLoading}
          isLoading={isLoading}
        />
        <SubmitButton isLoading={isLoading} isEdit={isEdit} />
      </Stack>
    </FormWrapper>
  );
}

/**
 * Applies a failed save's field details (from the board's
 * `LeadFormSubmitErrorContext`) to this form. Only errors raised after the
 * form mounted, and each once — so reopening the modal never resurrects a
 * previous attempt's errors, and editing a field never re-applies them.
 */
function ServerErrorsBridge() {
  const { form } = useFormInstance<LeadFormValues>();
  const submitError = useLeadFormSubmitError();
  const appliedSeq = useRef(submitError?.seq ?? 0);

  useEffect(() => {
    if (!submitError || submitError.seq <= appliedSeq.current) return;
    appliedSeq.current = submitError.seq;
    applyLeadServerErrors(form, submitError.error);
  }, [form, submitError]);

  return null;
}

function Fields({
  sources,
  sourcesLoading,
  isLoading,
}: {
  sources: LeadSource[];
  sourcesLoading: boolean;
  isLoading: boolean;
}) {
  const { form } = useFormInstance<LeadFormValues>();
  // The exact `admin` tier, not `useCurrentUser().isAdmin` (which also
  // covers `superadmin`, refused with `LEADS_ACTOR_FORBIDDEN` too).
  const { isLeadAdmin: isAdmin } = useLeadAccess();
  const selectedSource = sources.find((s) => s.id === form.values.source);
  const { creatableProps: sourceCreatable } = useCreatableLeadSource();

  // `fetchLeadSources()` never sends `include_inactive=true` (retired
  // sources must stay hidden from every picker except the reference-data
  // admin screen), so `sources` never contains a retired entry to resolve a
  // label from. Editing a lead whose source has since been retired shows
  // this field blank — a known, accepted limitation shared with every other
  // reference-data picker in this app, not something to work around here.
  // `toUpdatePayload` (LeadManagementBoard.tsx) still omits `source` from
  // the PATCH when it's untouched, so leaving the field alone doesn't block
  // saving the rest of the edit.
  const sourceOptions = sources.map(referenceEntryOption);

  return (
    <>
      <TextInput
        label="Full name"
        placeholder="Ram Bahadur Shrestha"
        required
        disabled={isLoading}
        {...form.getInputProps("full_name")}
      />

      <TextInput
        label="Email"
        type="email"
        placeholder="ram@example.com"
        autoComplete="email"
        disabled={isLoading}
        {...form.getInputProps("email")}
      />

      <CreatableSelect
        label="Lead source"
        placeholder={
          sourcesLoading ? "Loading sources…" : "How did they hear about us?"
        }
        description={
          isAdmin ? "Type a new name to add a source you don't see." : undefined
        }
        data={sourceOptions}
        loading={sourcesLoading}
        nothingFoundMessage={
          sourcesLoading
            ? "Loading…"
            : isAdmin
              ? "No matching source"
              : "No matching source. Ask an admin to add it."
        }
        required
        disabled={isLoading}
        {...form.getInputProps("source")}
        onChange={(value) => {
          form.setFieldValue("source", value ?? "");
          // Always clear on any source change (picked or just created), not
          // just when the new source doesn't require one — an explanation
          // written for the old source is never valid for a different one,
          // even when both happen to require detail.
          form.setFieldValue("source_detail", "");
        }}
        {...sourceCreatable}
      />

      {selectedSource?.requires_detail ? (
        <TextInput
          label="Please specify"
          placeholder="e.g. friend's name, event name"
          required
          disabled={isLoading}
          {...form.getInputProps("source_detail")}
        />
      ) : null}

      <TextInput
        label="Address"
        placeholder="Ward, tole, city"
        disabled={isLoading}
        {...form.getInputProps("address")}
      />

      <ContactNumbersField />

      <StudyInterestSection />

      <AcademicBackgroundSection />

      <LanguageSection />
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
      {isEdit ? "Save changes" : "Add lead"}
    </Button>
  );
}
