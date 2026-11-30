"use client";

import { useRef, useState } from "react";
import {
  FormShell,
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
import {
  Alert,
  DateInput,
  Divider,
  Select,
  SimpleGrid,
  Stack,
  TextInput,
} from "@peppermint/ui";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { LanguageTestsField } from "@/components/academic";
import { ApplicantPhotoField } from "../photograph";
import { AddressesSection } from "./components/AddressesSection";
import { ContactNumbersField } from "./components/ContactNumbersField";
import { EducationsField } from "./components/EducationsField";
import { EmergencyContactsField } from "./components/EmergencyContactsField";
import { FamilyMembersField } from "./components/FamilyMembersField";
import { IdentityNumbersSection } from "./components/IdentityNumbersSection";
import { PassportSection } from "./components/PassportSection";
import {
  useRevealStepErrors,
  useServerErrorBridge,
} from "./ApplicantForm.hooks";
import { applicantFormStepConfig } from "./ApplicantForm.schemas";
import type {
  ApplicantFormBodyProps,
  ApplicantFormProps,
  ApplicantFormValues,
  ServerErrorBridge,
  StepDocumentsProps,
  StepEducationTestsProps,
  StepIdentityProps,
} from "./ApplicantForm.types";
import { toApplicantPayload, toFormValues } from "./ApplicantForm.utils";

export type { ApplicantFormProps } from "./ApplicantForm.types";

/**
 * `applicantId` is `null` on create, and the photo control is hidden entirely
 * there rather than shown-and-disabled: a file's owner must exist before
 * `POST /files/` accepts it, so on create there is nothing to attach to and a
 * disabled control would only advertise a step the user can't take. The photo
 * is added from the edit form once the record exists.
 *
 * Order: the two required fields first (name, then the number), so the short
 * create's minimum sits at the top and the rest reads as optional detail;
 * email follows as the other way to reach them; then the three short identity
 * facts share one row (one column on a phone).
 */
function StepIdentity({ applicantId }: StepIdentityProps) {
  const { form } = useFormInstance<ApplicantFormValues>();
  return (
    <Stack gap="md">
      {applicantId ? (
        <ApplicantPhotoField
          applicantId={applicantId}
          name={form.values.full_name || "this applicant"}
          mode="deferred"
          value={form.values.photograph}
          onChange={(file) => form.setFieldValue("photograph", file)}
          error={form.errors.photograph as string | undefined}
        />
      ) : null}

      <TextInput
        label="Full name"
        placeholder="Ram Bahadur Shrestha"
        autoComplete="name"
        required
        {...form.getInputProps("full_name")}
      />

      <ContactNumbersField />

      <TextInput
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="ram@example.com"
        {...form.getInputProps("email")}
      />

      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <DateInput
          label="Date of birth"
          valueFormat="YYYY-MM-DD"
          placeholder="2004-05-17"
          clearable
          {...form.getInputProps("date_of_birth")}
        />
        <Select
          label="Gender"
          data={[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
            { value: "other", label: "Other" },
            { value: "undisclosed", label: "Undisclosed" },
          ]}
          clearable
          {...form.getInputProps("gender")}
          onChange={(value) => form.setFieldValue("gender", value ?? "")}
        />
        <TextInput
          label="Nationality"
          placeholder="Nepali"
          {...form.getInputProps("nationality")}
        />
      </SimpleGrid>
    </Stack>
  );
}

/** Citizenship / national ID first (the WODA letters need them), then passport. */
function StepDocuments({ hadExistingPassport }: StepDocumentsProps) {
  return (
    <Stack gap="md">
      <IdentityNumbersSection />
      <PassportSection hadExistingPassport={hadExistingPassport} />
    </Stack>
  );
}

/**
 * Both academic lists replace wholesale, and re-saving a record carried over
 * from the converted lead drops its "From lead" mark — so when such records
 * are present, say so before the user edits them (the payload leaves an
 * untouched list out entirely, keeping the mark).
 */
function StepEducationTests({
  hasCarriedOverRecords,
}: StepEducationTestsProps) {
  return (
    <Stack gap="lg">
      {hasCarriedOverRecords ? (
        <Alert
          color="blue"
          variant="light"
          icon={<InfoIcon size={16} aria-hidden />}
        >
          Records marked “From lead” came over when the lead was converted.
          Changing anything in a list re-saves that whole list and those marks
          are dropped; leave a list as it is to keep them.
        </Alert>
      ) : null}
      <EducationsField />
      <Divider />
      <LanguageTestsField
        path="language_tests"
        description="IELTS, PTE, TOEFL, Duolingo — every field but the test is optional."
      />
    </Stack>
  );
}

function StepFamilyEmergency() {
  return (
    <Stack gap="md">
      <FamilyMembersField />
      <EmergencyContactsField />
    </Stack>
  );
}

function ApplicantFormBody({
  title,
  description,
  onBack,
  steps,
  stepFields,
  allowStepJump,
  submitLabel,
  applicantId,
  bridgeRef,
  hadExistingPassport,
  hasCarriedOverRecords,
}: ApplicantFormBodyProps) {
  const { current, handleStepNext, handleStepBack } = useFormControls();
  useServerErrorBridge(bridgeRef, stepFields);
  useRevealStepErrors(stepFields);
  const stepComponents = [
    <StepIdentity key="identity" applicantId={applicantId} />,
    <AddressesSection key="addresses" />,
    <StepDocuments key="documents" hadExistingPassport={hadExistingPassport} />,
    <StepEducationTests
      key="education"
      hasCarriedOverRecords={hasCarriedOverRecords}
    />,
    <StepFamilyEmergency key="family-emergency" />,
  ];
  return (
    <FormShell
      title={title}
      description={description}
      onBack={onBack}
      steps={steps}
      // One step (the short create) is a plain form: no "Step 1 of 1".
      showStepper={steps.length > 1}
      showDirtyBanner
      allowStepJump={allowStepJump}
      submitLabel={submitLabel}
      onStepNext={handleStepNext}
      onStepBack={handleStepBack}
    >
      {stepComponents[current]}
    </FormShell>
  );
}

/**
 * Shared create+edit form (`POST`/`PATCH /api/v1/applicants/`,
 * `docs/backend/applicants/INTEGRATION.md` §7). Same field set both times —
 * one component serves both routes. The page (`pages/new`, `pages/edit`)
 * owns the mutation and navigation; this component assembles the payload,
 * hands it off via `onSubmit`, and — when that rejects — maps the server's
 * field errors (`APPLICANTS_EDUCATION_INVALID` / `_LANGUAGE_TEST_INVALID`
 * `details.fields`, or DRF-style `details`) onto the fields and jumps to the
 * first step holding one. The mutation's own toast is the only notification:
 * `finalSubmitFn` always resolves `{ ok: true }` so `FormWrapper` never raises
 * a duplicate.
 *
 * Create shows step 1 only and edit all five (`applicantFormStepConfig`).
 * Edit lets the stepper jump to any step: an Admin opens Edit to change one
 * thing, and walking Next through every step before it is pure friction.
 * Submit still lives on the last step only (`FormShell`'s footer), so a jump
 * there and Submit is the shortest save; a Submit that fails on a skipped
 * step brings the user to it (`useRevealStepErrors`).
 */
export function ApplicantForm({
  mode,
  initialValues,
  onBack,
  onSubmit,
}: ApplicantFormProps) {
  const hadExistingPassport = Boolean(initialValues?.passport);
  const bridgeRef = useRef<ServerErrorBridge | null>(null);
  const { steps, validation, stepFields } = applicantFormStepConfig(mode);
  // Captured once — FormWrapper reads `initial` once at mount, and the edit
  // payload compares the academic lists against this same snapshot.
  const [initial] = useState(() => toFormValues(initialValues));
  const hasCarriedOverRecords =
    initial.educations.some((e) => e.source_lead_id) ||
    initial.language_tests.some((t) => t.source_lead_id);

  return (
    <FormWrapper<ApplicantFormValues>
      initial={initial}
      validation={validation}
      stepFields={stepFields}
      finalSubmitFn={async (values) => {
        try {
          await onSubmit(
            toApplicantPayload(values, mode === "edit" ? initial : null),
            values.photograph,
          );
        } catch (error) {
          bridgeRef.current?.show(error);
        }
        return { ok: true };
      }}
      hasDirtCheck
    >
      <ApplicantFormBody
        hadExistingPassport={hadExistingPassport}
        hasCarriedOverRecords={hasCarriedOverRecords}
        applicantId={initialValues?.id ?? null}
        bridgeRef={bridgeRef}
        steps={steps}
        stepFields={stepFields}
        allowStepJump={mode === "edit" ? "always" : "never"}
        submitLabel={mode === "create" ? "Create applicant" : "Save changes"}
        title={mode === "create" ? "New applicant" : "Edit applicant"}
        description={
          mode === "create"
            ? "Name and one contact number are enough to start. Add passport, education and family from Edit when you have them."
            : "Lists (contact numbers, addresses, family, emergency contacts, education, tests) are saved as a complete set."
        }
        onBack={onBack}
      />
    </FormWrapper>
  );
}
