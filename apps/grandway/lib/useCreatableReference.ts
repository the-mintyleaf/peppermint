"use client";

import { useCallback } from "react";
import type { QueryKey } from "@peppermint/ui";
import {
  CreateOptionError,
  type CreatableSelectOption,
  type CreatableSelectProps,
} from "@peppermint/ui";
import { useAppMutation } from "@peppermint/admin";

import { getApiErrorMessage } from "@/lib/authErrorMessages";

const isConflict = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status === 409;

const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

interface UseCreatableReferenceOptions<TEntity> {
  /** Whether this user may create one. False hides the create row entirely. */
  canCreate: boolean;
  /** What the row calls it: `Add "X" as a new <noun>`. */
  noun: string;
  /** The resource's create call, given the typed name (trimmed). */
  create: (name: string) => Promise<TEntity>;
  toOption: (entity: TEntity) => CreatableSelectOption;
  /** The entity's name, to recognise an existing one after a 409. */
  nameOf: (entity: TEntity) => string;
  /**
   * Find an existing entity by name. Runs after a 409 duplicate (and before
   * creating, when `checkFirst`), so the existing one is selected instead.
   */
  findExisting: (name: string) => Promise<TEntity[]>;
  /** Look the name up before creating (for lists the picker only has page 1 of). */
  checkFirst?: boolean;
  /** Whether a refusal means "it already exists". Default: HTTP 409. */
  isDuplicate?: (error: unknown) => boolean;
  /** For code + name resources: the code the typed name becomes. */
  deriveCode?: (name: string) => string;
  /** Keys refetched once one is created, so the picker lists it. */
  invalidateKeys: QueryKey[];
  errorTitle: string;
  getErrorMessage?: (error: unknown) => string;
}

type CreatableProps = Pick<
  CreatableSelectProps,
  | "canCreate"
  | "onCreate"
  | "createLabel"
  | "createHint"
  | "isCreatable"
  | "messages"
>;

/**
 * Wires one reference resource (a country, a loss reason, …) to a
 * `CreatableSelect`: spread `creatableProps` onto the select.
 *
 * - Creating selects the new option; no success toast (the field shows it).
 * - A duplicate (409 by default) selects the existing entry found by name. Found
 *   nowhere (retired, or the code is taken under another name) → an error under
 *   the field pointing to where the list is managed.
 * - Any other refusal is a red notification, and the typed text stays.
 */
export function useCreatableReference<TEntity>({
  canCreate,
  noun,
  create,
  toOption,
  nameOf,
  findExisting,
  checkFirst = false,
  isDuplicate = isConflict,
  deriveCode,
  invalidateKeys,
  errorTitle,
  getErrorMessage = getApiErrorMessage,
}: UseCreatableReferenceOptions<TEntity>): {
  creatableProps: CreatableProps;
  isCreating: boolean;
} {
  const mutation = useAppMutation<TEntity, string>({
    mutationFn: create,
    errorTitle,
    getErrorMessage,
    invalidateKeys,
    shouldNotifyError: (error) => !isDuplicate(error),
  });
  const { mutateAsync } = mutation;

  const findByName = useCallback(
    async (name: string) =>
      (await findExisting(name)).find((entity) =>
        sameName(nameOf(entity), name),
      ),
    [findExisting, nameOf],
  );

  const onCreate = useCallback(
    async (query: string) => {
      const name = query.trim();
      if (checkFirst) {
        const existing = await findByName(name);
        if (existing) return toOption(existing);
      }
      try {
        return toOption(await mutateAsync(name));
      } catch (error) {
        if (!isDuplicate(error)) throw error;
        const existing = await findByName(name);
        if (existing) return toOption(existing);
        throw new CreateOptionError(
          `A ${noun} with this name or code already exists, or was retired. Check the ${noun} list.`,
        );
      }
    },
    [checkFirst, findByName, isDuplicate, mutateAsync, noun, toOption],
  );

  return {
    creatableProps: {
      canCreate,
      onCreate,
      createLabel: (query) => `Add "${query.trim()}" as a new ${noun}`,
      createHint: deriveCode
        ? (query) => `Code: ${deriveCode(query)}`
        : undefined,
      isCreatable: deriveCode ? (query) => deriveCode(query) !== "" : undefined,
      messages: {
        creating: (query) => `Adding ${query.trim()}…`,
        created: (label) => `${label} added and selected`,
      },
    },
    isCreating: mutation.isPending,
  };
}
