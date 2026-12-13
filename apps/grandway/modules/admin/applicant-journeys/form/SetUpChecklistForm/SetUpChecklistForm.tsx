"use client";

import { useState } from "react";
import { z } from "zod";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";
import { Box, Button, Group, Stack, Text } from "@peppermint/ui";

import { QueryErrorState } from "@/components/QueryErrorState";
import { useTemplatesList } from "@/modules/admin/checklists/checklists.hooks";
import { ACTIVE_TEMPLATES_PARAMS } from "@/modules/admin/checklists/checklists.params";
import type { ChecklistTemplate } from "@/modules/admin/checklists/checklists.types";

import { useSetUpJourneyChecklist } from "../../applicantJourneys.hooks";
import {
  ChecklistChoiceField,
  preselectedChecklist,
  toChecklistStart,
  type ChecklistChoiceValues,
} from "../components/ChecklistChoiceField";
import { TargetCountryField } from "../JourneyFormFields";
import type { SetUpChecklistFormProps } from "./SetUpChecklistForm.types";

const schema = z
  .object({
    target_country: z.string().min(1, "Choose where they're going"),
    checklist: z.string().min(1, "Choose a checklist, or start blank"),
    checklist_title: z.string(),
  })
  .passthrough();

/**
 * Give a journey that has none its checklist: the destination (asked only when
 * missing), then the same chooser as adding a journey. Waits for the saved
 * checklists before mounting the form, so the destination's standard one can
 * be preselected from the first render.
 */
export function SetUpChecklistForm(props: SetUpChecklistFormProps) {
  const templates = useTemplatesList(ACTIVE_TEMPLATES_PARAMS);

  if (templates.isError) {
    return (
      <Box p={props.padded ? "md" : 0}>
        <QueryErrorState
          message="Couldn't load the saved checklists."
          onRetry={() => templates.refetch()}
          isRetrying={templates.isRefetching}
        />
      </Box>
    );
  }
  if (!templates.data) {
    return (
      <Text size="xs" c="dimmed" p={props.padded ? "md" : 0}>
        Loading checklists…
      </Text>
    );
  }
  // Keyed on the destination: FormWrapper reads `initial` once, so a country
  // saved elsewhere (Edit journey) must remount the form, not leave it asking.
  return (
    <SetUpChecklistFormBody
      key={props.journey.target_country}
      {...props}
      templates={templates.data.data}
    />
  );
}

function SetUpChecklistFormBody({
  journey,
  onDone,
  onCancel,
  padded = false,
  templates,
}: SetUpChecklistFormProps & { templates: ChecklistTemplate[] }) {
  const mutation = useSetUpJourneyChecklist(journey.id);
  const hadCountry = Boolean(journey.target_country);
  const [initial] = useState<ChecklistChoiceValues>(() => ({
    target_country: journey.target_country,
    checklist: preselectedChecklist(templates, journey.target_country),
    checklist_title: "",
  }));

  return (
    <FormWrapper<ChecklistChoiceValues>
      initial={initial}
      validation={[schema]}
      finalSubmitFn={async (values) => {
        mutation.mutate(
          {
            country: hadCountry ? undefined : values.target_country,
            checklist: toChecklistStart(values),
          },
          { onSuccess: () => onDone?.() },
        );
        return { ok: true };
      }}
    >
      <Stack gap="md" p={padded ? "md" : 0}>
        {hadCountry ? null : (
          <CountryStep isLoading={mutation.isPending} templates={templates} />
        )}
        <ChecklistChoiceField
          isLoading={mutation.isPending}
          allowLater={false}
        />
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

function CountryStep({
  isLoading,
  templates,
}: {
  isLoading: boolean;
  templates: ChecklistTemplate[];
}) {
  const { form } = useFormInstance<ChecklistChoiceValues>();
  return (
    <TargetCountryField
      isLoading={isLoading}
      description="This journey has no destination yet — its checklist is based on it"
      onCountryChange={(country) =>
        form.setFieldValue(
          "checklist",
          country ? preselectedChecklist(templates, country) : "",
        )
      }
    />
  );
}

function SubmitButton({ isLoading }: { isLoading: boolean }) {
  const { handleSubmit, isLoading: submitting } = useFormControls();
  return (
    <Button onClick={handleSubmit} loading={isLoading || submitting}>
      Set up checklist
    </Button>
  );
}
