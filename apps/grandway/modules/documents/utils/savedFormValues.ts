/**
 * A form's starting values: each default replaced by the saved value of the
 * same key and type, so Edit fields opens with what the document holds rather
 * than blank defaults. Keys the form doesn't own are not copied here (the form
 * spreads the saved content back on submit).
 */
export function savedFormValues<T extends Record<string, unknown>>(
  defaults: T,
  saved: unknown,
): T {
  const stored = (saved ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [
      key,
      typeof stored[key] === typeof fallback ? stored[key] : fallback,
    ]),
  ) as T;
}
