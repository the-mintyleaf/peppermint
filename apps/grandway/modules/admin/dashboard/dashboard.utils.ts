import { dayjs } from "@peppermint/ui";

/**
 * When the figures on screen were fetched (`useQuery`'s `dataUpdatedAt`).
 * Nothing polls, so the page says when its data landed instead of implying it
 * is live. `0` means nothing has landed yet.
 */
export function formatFetchedAt(updatedAt: number): string {
  if (!updatedAt) return "—";
  return dayjs(updatedAt).format("h:mm A");
}

/** "4 days ago" — `—` when there is no date. */
export function formatSince(value: string | null | undefined): string {
  if (!value) return "—";
  return dayjs(value).fromNow();
}
