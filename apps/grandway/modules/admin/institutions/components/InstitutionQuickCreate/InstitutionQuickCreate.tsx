"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Button,
  CreatableSelect,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
} from "@peppermint/ui";

import {
  countryIdOption,
  useCountries,
  useCreatableCountry,
  useQuickCreateInstitution,
} from "../../institutions.hooks";
import type { InstitutionQuickCreateProps } from "./InstitutionQuickCreate.types";

/**
 * The institution picker's inline create step: name and country, right under
 * the field. An institution needs a country, so it can't be a one-field create
 * row. It is not a nested modal (the program form is already one) and not a
 * nested `<form>`: Enter inside it adds the institution, never submits the
 * program form around it.
 */
export function InstitutionQuickCreate({
  initialName,
  disabled,
  onCreated,
  onCancel,
}: InstitutionQuickCreateProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [country, setCountry] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const { creatableProps: countryCreatable } = useCreatableCountry();
  const create = useQuickCreateInstitution();

  // Opening the panel moves focus to its first field, the name typed so far.
  useEffect(() => nameRef.current?.focus(), []);

  const countryOptions = useMemo(
    () => countries.map(countryIdOption),
    [countries],
  );
  const busy = Boolean(disabled) || create.isPending;
  const nameError = showErrors && !name.trim() ? "Enter a name" : undefined;
  const countryError = showErrors && !country ? "Pick a country" : undefined;

  const handleAdd = async () => {
    setShowErrors(true);
    if (!name.trim() || !country) return;
    try {
      onCreated(await create.mutateAsync({ name: name.trim(), country }));
    } catch {
      // The mutation has shown why; the panel keeps what was typed.
    }
  };

  // Enter in one of the panel's inputs adds the institution instead of
  // submitting the program form. Buttons keep their own Enter (Cancel cancels),
  // and a picker that handled Enter itself (picking an option) is left alone.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" || event.defaultPrevented) return;
    if ((event.target as HTMLElement).tagName !== "INPUT") return;
    event.preventDefault();
    void handleAdd();
  };

  return (
    <Paper withBorder p="sm" radius="sm" onKeyDown={handleKeyDown}>
      <Stack gap="sm">
        <Text size="sm" fw={500}>
          New institution
        </Text>
        <TextInput
          label="Name"
          required
          value={name}
          error={nameError}
          disabled={busy}
          onChange={(event) => setName(event.currentTarget.value)}
          ref={nameRef}
        />
        <CreatableSelect
          label="Country"
          placeholder="Pick a country"
          data={countryOptions}
          loading={countriesLoading}
          nothingFoundMessage="No matching country"
          required
          value={country}
          error={countryError}
          disabled={busy}
          onChange={setCountry}
          {...countryCreatable}
        />
        <Group justify="flex-end" gap="xs">
          <Button
            variant="default"
            size="xs"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            size="xs"
            onClick={() => void handleAdd()}
            loading={create.isPending}
            disabled={disabled}
          >
            Add institution
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
