/** A before/after value as text: blank reads as an em-dash, objects as JSON. */
export function renderValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}
