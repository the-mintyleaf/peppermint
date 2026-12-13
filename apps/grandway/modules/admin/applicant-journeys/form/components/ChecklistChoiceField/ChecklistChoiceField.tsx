"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Group,
  Loader,
  Radio,
  Stack,
  Text,
  TextInput,
} from "@peppermint/ui";
import { useFormInstance } from "@peppermint/admin";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";

import { QueryErrorState } from "@/components/QueryErrorState";
import { useCurrentUser } from "@/modules/admin/authenticate/_shared/useCurrentUser";
// Concrete-file imports of `checklists` / `institutions` (never their barrels).
import { NewTemplateFlow } from "@/modules/admin/checklists/_shared/NewTemplateFlow";
import { useTemplatesList } from "@/modules/admin/checklists/checklists.hooks";
import { ACTIVE_TEMPLATES_PARAMS } from "@/modules/admin/checklists/checklists.params";
import { useCountries } from "@/modules/admin/institutions/institutions.hooks";

import classes from "./ChecklistChoiceField.module.css";
import type {
  ChecklistChoiceFieldProps,
  ChecklistChoiceValues,
} from "./ChecklistChoiceField.types";
import {
  activeStepCount,
  CHECKLIST_BLANK,
  CHECKLIST_LATER,
  checklistsForCountry,
  defaultBlankTitle,
} from "./ChecklistChoiceField.utils";

interface ChoiceCardProps {
  value: string;
  title: string;
  detail: string;
  badge?: string;
}

/** One option: a whole-card radio, title + what it gives you. */
function ChoiceCard({ value, title, detail, badge }: ChoiceCardProps) {
  return (
    <Radio.Card value={value} radius="md" p="sm" className={classes.card}>
      <Group wrap="nowrap" align="flex-start" gap="sm">
        <Radio.Indicator mt={2} />
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Group gap={6} wrap="nowrap">
            <Text size="sm" fw={600}>
              {title}
            </Text>
            {badge ? (
              <Badge size="xs" variant="light" color="green">
                {badge}
              </Badge>
            ) : null}
          </Group>
          <Text size="xs" c="dimmed">
            {detail}
          </Text>
        </Stack>
      </Group>
    </Radio.Card>
  );
}

function stepsLabel(count: number): string {
  return count === 1 ? "1 step" : `${count} steps`;
}

/**
 * "Which checklist?" — asked right after the destination. The country's saved
 * checklists come first (its standard one preselected by the host form), then
 * general ones, then "Start blank" and, when adding a journey, "Decide later".
 * An Admin who finds nothing suitable can write a new workflow template from
 * here; once published it appears in this list.
 */
export function ChecklistChoiceField({
  isLoading,
  allowLater,
}: ChecklistChoiceFieldProps) {
  const { form } = useFormInstance<ChecklistChoiceValues>();
  const { authorityType } = useCurrentUser();
  const { data: countries = [] } = useCountries();
  const templates = useTemplatesList(ACTIVE_TEMPLATES_PARAMS);
  const [authoring, setAuthoring] = useState(false);

  const country = form.values.target_country;
  const choice = form.values.checklist;
  const isAdmin = authorityType === "admin";
  const countryId = countries.find((c) => c.name === country)?.id ?? null;
  const { forCountry, general, standard } = checklistsForCountry(
    templates.data?.data ?? [],
    country,
  );

  if (!country && allowLater) {
    return (
      <Text size="xs" c="dimmed">
        Choose the destination first — its checklist options appear here. No
        destination yet? Add the journey now and pick a checklist later.
      </Text>
    );
  }
  if (templates.isLoading) {
    return (
      <Group gap="xs">
        <Loader size="xs" aria-label="Loading checklists" />
        <Text size="xs" c="dimmed">
          Loading checklists…
        </Text>
      </Group>
    );
  }
  if (templates.isError) {
    return (
      <QueryErrorState
        message="Couldn't load the saved checklists."
        onRetry={() => templates.refetch()}
        isRetrying={templates.isRefetching}
      />
    );
  }

  const none = forCountry.length === 0;

  return (
    <Stack gap="xs">
      <Radio.Group
        label="Checklist"
        description={
          country
            ? `The steps to get them to ${country}. Steps can be added, skipped or ticked off any time.`
            : "The steps to follow on this journey."
        }
        value={choice || null}
        onChange={(value) => form.setFieldValue("checklist", value)}
        error={form.errors.checklist}
        readOnly={isLoading}
      >
        <Stack gap="xs" mt="xs">
          {none && country ? (
            <Text size="xs" c="dimmed">
              No saved checklist for {country} yet
              {isAdmin
                ? " — start blank, or create one below."
                : " — start blank, or ask an Admin to create one."}
            </Text>
          ) : null}
          {forCountry.map((t) => (
            <ChoiceCard
              key={t.id}
              value={t.id}
              title={t.label}
              badge={t.is_default ? "Standard" : undefined}
              detail={stepsLabel(activeStepCount(t))}
            />
          ))}
          {general.length > 0 ? (
            <Text size="xs" fw={600} c="dimmed" mt={4}>
              General checklists
            </Text>
          ) : null}
          {general.map((t) => (
            <ChoiceCard
              key={t.id}
              value={t.id}
              title={t.label}
              detail={stepsLabel(activeStepCount(t))}
            />
          ))}
          <ChoiceCard
            value={CHECKLIST_BLANK}
            title="Start blank"
            detail="An empty checklist you add steps to yourself"
          />
          {choice === CHECKLIST_BLANK ? (
            <TextInput
              label="Checklist name"
              description="Optional"
              placeholder={defaultBlankTitle(country)}
              disabled={isLoading}
              {...form.getInputProps("checklist_title")}
            />
          ) : null}
          {allowLater ? (
            <ChoiceCard
              value={CHECKLIST_LATER}
              title="Decide later"
              detail="Add the journey now and choose its checklist afterwards"
            />
          ) : null}
        </Stack>
      </Radio.Group>

      {isAdmin ? (
        <>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<PlusIcon size={14} aria-hidden />}
            onClick={() => setAuthoring(true)}
            style={{ alignSelf: "flex-start" }}
          >
            {country
              ? `New workflow template for ${country}`
              : "New workflow template"}
          </Button>
          <NewTemplateFlow
            opened={authoring}
            onClose={() => setAuthoring(false)}
            countryId={countryId}
            makeDefault={standard === null}
          />
        </>
      ) : null}
    </Stack>
  );
}
