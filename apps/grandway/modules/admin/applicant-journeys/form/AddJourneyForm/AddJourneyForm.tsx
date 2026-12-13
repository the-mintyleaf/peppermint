"use client";

import { useId, useState } from "react";
import { z } from "zod";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
import {
  Box,
  Button,
  Collapse,
  Group,
  Stack,
  Text,
  UnstyledButton,
} from "@peppermint/ui";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";

import { FormSection } from "@/components/FormSection";
import { useTemplatesList } from "@/modules/admin/checklists/checklists.hooks";
import { ACTIVE_TEMPLATES_PARAMS } from "@/modules/admin/checklists/checklists.params";

import { useAddJourney } from "../../applicantJourneys.hooks";
import {
  ChecklistChoiceField,
  preselectedChecklist,
  toChecklistStart,
} from "../components/ChecklistChoiceField";
import { journeySchema, toJourneyPayload } from "../JourneyForm";
import {
  NotesField,
  StudyFields,
  TargetCountryField,
  TimingBudgetFields,
} from "../JourneyFormFields";
import type {
  AddJourneyFormProps,
  AddJourneyValues,
} from "./AddJourneyForm.types";

const schema = journeySchema
  .extend({ checklist: z.string(), checklist_title: z.string() })
  .superRefine((v, ctx) => {
    if (v.target_country && !v.checklist) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["checklist"],
        message: "Choose a checklist, start blank, or decide later",
      });
    }
  });

function initialValues(applicantId: string): AddJourneyValues {
  return {
    applicant: applicantId,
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
    checklist: "",
    checklist_title: "",
  };
}

/**
 * Add a journey the way it is thought about: where are they going, which
 * checklist gets them there, and — only if known — the rest. The destination
 * preselects that country's standard checklist; everything else is optional
 * and folded away. One submit creates the journey and starts its checklist
 * (`useAddJourney`).
 */
export function AddJourneyForm(props: AddJourneyFormProps) {
  // Wait for the saved checklists, so picking a country can preselect its
  // standard one from the first pick. A failed load still shows the form —
  // the chooser says so and offers Start blank / Decide later.
  const templates = useTemplatesList(ACTIVE_TEMPLATES_PARAMS);
  if (templates.isLoading) {
    return (
      <Text size="xs" c="dimmed" p={props.padded ? "md" : 0}>
        Loading…
      </Text>
    );
  }
  return <AddJourneyFormBody {...props} />;
}

function AddJourneyFormBody({
  applicantId,
  onAdded,
  onCancel,
  padded = false,
}: AddJourneyFormProps) {
  const mutation = useAddJourney();
  // Read once: FormWrapper takes `initial` at mount.
  const [initial] = useState(() => initialValues(applicantId));

  return (
    <FormWrapper<AddJourneyValues>
      initial={initial}
      validation={[schema]}
      finalSubmitFn={async (values) => {
        mutation.mutate(
          {
            journey: toJourneyPayload(values),
            checklist: values.target_country
              ? toChecklistStart(values)
              : { kind: "later" },
          },
          { onSuccess: onAdded },
        );
        return { ok: true };
      }}
    >
      <Stack gap="lg" p={padded ? "md" : 0}>
        <DestinationSection isLoading={mutation.isPending} />
        <FormSection title="Which checklist?">
          <ChecklistChoiceField isLoading={mutation.isPending} allowLater />
        </FormSection>
        <MoreDetails isLoading={mutation.isPending} />
        <Group justify="flex-end" gap="xs">
          {onCancel ? (
            <Button
              variant="default"
              onClick={onCancel}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
          ) : null}
          <SubmitButton isLoading={mutation.isPending} />
        </Group>
      </Stack>
    </FormWrapper>
  );
}

/** Picking a country preselects its standard checklist (or clears a stale pick). */
function DestinationSection({ isLoading }: { isLoading: boolean }) {
  const { form } = useFormInstance<AddJourneyValues>();
  const templates = useTemplatesList(ACTIVE_TEMPLATES_PARAMS);

  return (
    <FormSection title="Where are they going?">
      <TargetCountryField
        isLoading={isLoading}
        description="Their checklist is based on this"
        onCountryChange={(country) =>
          form.setFieldValue(
            "checklist",
            country
              ? preselectedChecklist(templates.data?.data ?? [], country)
              : "",
          )
        }
      />
    </FormSection>
  );
}

/** The journey's other facts — rarely all known on day one, so folded away. */
function MoreDetails({ isLoading }: { isLoading: boolean }) {
  const [open, setOpen] = useState(false);
  const regionId = useId();
  return (
    <Box>
      <UnstyledButton
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={regionId}
      >
        <Group gap={4}>
          {open ? (
            <CaretDownIcon size={14} aria-hidden />
          ) : (
            <CaretRightIcon size={14} aria-hidden />
          )}
          <Text size="sm" fw={600}>
            More details
          </Text>
          <Text size="xs" c="dimmed">
            Optional — institution, program, intake, budget
          </Text>
        </Group>
      </UnstyledButton>
      <Collapse expanded={open}>
        <Stack gap="md" pt="md" id={regionId}>
          <StudyFields isLoading={isLoading} />
          <TimingBudgetFields isLoading={isLoading} />
          <NotesField isLoading={isLoading} />
        </Stack>
      </Collapse>
    </Box>
  );
}

function SubmitButton({ isLoading }: { isLoading: boolean }) {
  const { handleSubmit, isLoading: submitting } = useFormControls();
  return (
    <Button onClick={handleSubmit} loading={isLoading || submitting}>
      Add journey
    </Button>
  );
}
