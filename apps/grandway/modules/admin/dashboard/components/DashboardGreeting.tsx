"use client";

import { Group, Skeleton, Stack, Text } from "@peppermint/ui";
import { useCurrentUser } from "@/modules/admin/authenticate/_shared/useCurrentUser";
import { DISPLAY_TRACKING, TYPE_GREETING } from "../dashboard.typeScale";
import { formatFetchedAt } from "../dashboard.utils";
import type { DashboardGreetingProps } from "./DashboardGreeting.types";

/**
 * The page's one display-size line. It names the operator, which also confirms
 * whose figures these are, and says when they were fetched — nothing on the
 * page polls, so "last updated" is the honest alternative to implying it is live.
 */
export function DashboardGreeting({
  fetchedAt,
  isError,
  controls,
}: DashboardGreetingProps) {
  const { user, isLoading } = useCurrentUser();
  const name = user?.display_name?.trim();

  return (
    <Group justify="space-between" align="flex-end" gap="md">
      <Stack gap={4} style={{ minWidth: 0 }}>
        {isLoading ? (
          <Skeleton height={32} width={300} radius="sm" />
        ) : (
          <Text component="h1" {...TYPE_GREETING} style={DISPLAY_TRACKING}>
            Welcome back{name ? `, ${name}` : ""}
          </Text>
        )}
        <Text size="sm" c="dimmed">
          {fetchedAt ? (
            <>
              Last updated{" "}
              <Text span fw={600} c="var(--mantine-color-text)">
                {formatFetchedAt(fetchedAt)}
              </Text>
            </>
          ) : isError ? (
            "The latest figures couldn't be loaded"
          ) : (
            "Loading the latest figures…"
          )}
        </Text>
      </Stack>
      {controls}
    </Group>
  );
}
