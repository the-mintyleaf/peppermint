"use client";

import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Group,
  Loader,
  Stack,
  Tabs,
  Text,
  VisuallyHidden,
} from "@peppermint/ui";
import {
  FormWrapper,
  useFormControls,
  useFormInstance,
} from "@peppermint/admin";

import { useDocumentEditor } from "../../context";
import { useDocumentPrefill } from "../../hooks/useDocumentPrefill";
import type { DocumentFormProps } from "../../documents.types";
import {
  isCvBuilderContent,
  normalizeCvBuilderContent,
  seedCvFromPrefill,
} from "./cvBuilderContent";
import {
  CV_FORM_TABS,
  countErrorsByTab,
  cvBuilderSchema,
  entryCount,
  tabOfPath,
  toCvContent,
  toCvFormValues,
} from "./cvBuilderForm.utils";
import {
  CvCustomSection,
  CvEducationSection,
  CvExperienceSection,
  CvLanguagesSection,
  CvPersonalSection,
  CvReferencesSection,
  CvSkillsSection,
  CvSummarySection,
  CvTrainingSection,
} from "./CvBuilderSections";
import type {
  CvBuilderFormBodyProps,
  CvBuilderFormValues,
  CvBuilderTabsProps,
  CvFormTab,
  CvSubmitButtonProps,
  CvTabErrorBadgeProps,
} from "./CvBuilderForm.types";

/**
 * The CV builder's words: personal details and every section, one tab each.
 * How it prints (layout, accent, which sections and in what order) is the
 * Customizations panel's.
 *
 * A NEW CV, or an older one that has never been built (v1 content), opens
 * seeded from the applicant file once: personal details, education and test
 * results. `FormWrapper` reads `initial` once, so the form mounts only after a
 * fresh prefill fetch has settled; a failed one opens it unseeded with a notice.
 */
export function CvBuilderForm(props: DocumentFormProps) {
  const existing = props.initialContent;
  const seeds = !isCvBuilderContent(existing) && Boolean(props.applicantId);
  const prefill = useDocumentPrefill(props.applicantId, { enabled: seeds });

  if (seeds && !prefill.isFetchedAfterMount && !prefill.isError) {
    return (
      <Center p="xl">
        <Loader size="sm" aria-label="Loading the applicant's details" />
      </Center>
    );
  }

  return (
    <CvBuilderFormBody
      {...props}
      existing={existing}
      prefill={seeds ? (prefill.data ?? null) : null}
      prefillFailed={seeds && prefill.isError}
    />
  );
}

function initialValues(
  existing: unknown,
  prefill: CvBuilderFormBodyProps["prefill"],
  fallbackName: string | undefined,
): CvBuilderFormValues {
  // An older (v1) body reads as the v2 defaults, so both paths are one call.
  const base = normalizeCvBuilderContent(existing);
  const seeded = prefill ? seedCvFromPrefill(base, prefill) : base;
  if (!seeded.personal.full_name && fallbackName) {
    seeded.personal = { ...seeded.personal, full_name: fallbackName };
  }
  return toCvFormValues(seeded);
}

function CvBuilderFormBody({
  applicantId,
  studentFullData,
  onSubmit,
  isLoading,
  existing,
  prefill,
  prefillFailed,
}: CvBuilderFormBodyProps) {
  const [initial] = useState(() =>
    initialValues(existing, prefill, studentFullData?.fullName),
  );
  const [tab, setTab] = useState<CvFormTab>("personal");
  const isBuilt = isCvBuilderContent(existing);

  // The content as it is now, not as it was when the modal opened: a
  // Customizations change saved since then must survive this save.
  const editor = useDocumentEditor();
  const handleFinalSubmit = async (values: CvBuilderFormValues) => {
    const latest = editor.activeDocument?.content ?? existing;
    try {
      await onSubmit(toCvContent(values, latest));
    } catch {
      // The editor has toasted the refusal and keeps the modal open.
    }
    // `ok: true` even on a refusal, so FormWrapper adds no second toast.
    return { ok: true };
  };

  return (
    <FormWrapper<CvBuilderFormValues>
      initial={initial}
      validation={[cvBuilderSchema]}
      finalSubmitFn={handleFinalSubmit}
    >
      <Stack gap={0} pt="md">
        {prefillFailed ? (
          <Box px="md" pb="md">
            <Alert color="yellow" variant="light" p="xs">
              <Text size="xs">
                Couldn&apos;t load the applicant file. Fill the fields by hand.
              </Text>
            </Alert>
          </Box>
        ) : null}
        <CvBuilderTabs
          tab={tab}
          onTabChange={setTab}
          applicantId={applicantId}
          studentName={studentFullData?.fullName}
          disabled={isLoading}
        />
        <Box p="md">
          <SubmitButton
            label={isBuilt ? "Save changes" : "Create CV"}
            isLoading={isLoading}
            onInvalid={(paths) => {
              const first = paths[0];
              if (first) setTab(tabOfPath(first));
            }}
          />
        </Box>
      </Stack>
    </FormWrapper>
  );
}

function CvBuilderTabs({
  tab,
  onTabChange,
  applicantId,
  studentName,
  disabled,
}: CvBuilderTabsProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const errors = countErrorsByTab(form.errors);
  return (
    <Tabs
      value={tab}
      onChange={(value) => onTabChange((value as CvFormTab) ?? "personal")}
      orientation="vertical"
      keepMounted
      px="md"
    >
      <Tabs.List miw={190}>
        {CV_FORM_TABS.map(({ value, label }) => {
          const count = entryCount(form.values, value);
          return (
            <Tabs.Tab
              key={value}
              value={value}
              fz="xs"
              fw={600}
              rightSection={
                <Group gap={4} wrap="nowrap">
                  {count ? (
                    <Text size="xs" c="dimmed">
                      {count}
                    </Text>
                  ) : null}
                  <TabErrorBadge count={errors[value]} />
                </Group>
              }
            >
              {label}
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
      <Tabs.Panel value="personal" pl="md">
        <CvPersonalSection
          applicantId={applicantId}
          studentName={studentName}
          disabled={disabled}
        />
      </Tabs.Panel>
      <Tabs.Panel value="summary" pl="md">
        <CvSummarySection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="education" pl="md">
        <CvEducationSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="experience" pl="md">
        <CvExperienceSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="skills" pl="md">
        <CvSkillsSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="languages" pl="md">
        <CvLanguagesSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="training" pl="md">
        <CvTrainingSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="references" pl="md">
        <CvReferencesSection disabled={disabled} />
      </Tabs.Panel>
      <Tabs.Panel value="custom" pl="md">
        <CvCustomSection disabled={disabled} />
      </Tabs.Panel>
    </Tabs>
  );
}

/** A tab's fields to fix, in words for screen readers, not colour alone. */
function TabErrorBadge({ count }: CvTabErrorBadgeProps) {
  if (count === 0) return null;
  return (
    <>
      <Badge size="xs" color="red" variant="filled" circle aria-hidden>
        {count}
      </Badge>
      <VisuallyHidden>
        {count === 1 ? "1 field to fix" : `${count} fields to fix`}
      </VisuallyHidden>
    </>
  );
}

function SubmitButton({ label, isLoading, onInvalid }: CvSubmitButtonProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const { handleSubmit, isLoading: submitting } = useFormControls();
  const submit = () => {
    // Validate first so a failed save opens the tab holding the first error.
    const { hasErrors, errors } = form.validate();
    if (hasErrors) {
      onInvalid(Object.keys(errors));
      return;
    }
    void handleSubmit();
  };
  return (
    <Button onClick={submit} loading={isLoading || submitting} fullWidth>
      {label}
    </Button>
  );
}
