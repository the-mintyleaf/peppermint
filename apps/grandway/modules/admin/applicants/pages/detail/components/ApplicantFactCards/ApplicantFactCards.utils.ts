import { dayjs } from "@peppermint/ui";

import type { ApplicantAddress } from "../../../../applicants.types";

export const FACT_DATE = "MMM D, YYYY";

export function formatFactDate(value: string | null | undefined) {
  return value ? dayjs(value).format(FACT_DATE) : null;
}

export function formatAddress(
  address: ApplicantAddress | undefined,
): string | null {
  if (!address) return null;
  return (
    [
      address.street_address,
      address.municipality,
      address.ward ? `Ward ${address.ward}` : null,
      address.district,
      address.province,
      address.country,
      address.postal_code,
    ]
      .filter(Boolean)
      .join(", ") || null
  );
}

/** "Mar 3, 2001 (25)": the date as recorded, with the age it implies today. */
export function formatBirthDate(value: string | null | undefined) {
  if (!value) return null;
  const born = dayjs(value);
  const age = dayjs().diff(born, "year");
  return age >= 0
    ? `${born.format(FACT_DATE)} (${age})`
    : born.format(FACT_DATE);
}

/**
 * Expiry blocks visas, so it is coloured by urgency rather than shown as a
 * plain date (`docs/backend/applicants/CONCEPT.md`): comfortably valid, inside
 * a 90-day window, or past. The word carries the meaning; colour repeats it.
 */
export function expiryTone(expiryDate: string): {
  color: string;
  label: string;
} {
  const days = dayjs(expiryDate).diff(dayjs(), "day");
  if (days < 0) return { color: "red", label: "Expired" };
  if (days <= 90) return { color: "yellow", label: "Expiring soon" };
  return { color: "green", label: "Valid" };
}
