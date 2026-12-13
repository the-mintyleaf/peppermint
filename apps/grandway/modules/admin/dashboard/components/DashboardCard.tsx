"use client";

import Link from "next/link";
import {
  ActionIcon,
  Box,
  Card,
  Group,
  Stack,
  Text,
  Tooltip,
} from "@peppermint/ui";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { TYPE_CARD_TITLE } from "../dashboard.typeScale";
import type { DashboardCardProps } from "./DashboardCard.types";

/**
 * The shell every large card wears: title left, an optional view switch and the
 * arrow link to the card's own page right. The arrow is a real link (`<a>`), so
 * it opens in a new tab and shows its destination like any other link.
 */
export function DashboardCard({
  title,
  subtitle,
  href,
  linkLabel,
  controls,
  children,
}: DashboardCardProps) {
  return (
    <Card withBorder radius="lg" p="lg" h="100%">
      <Group justify="space-between" align="flex-start" gap="sm" mb="md">
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text component="h2" {...TYPE_CARD_TITLE}>
            {title}
          </Text>
          {subtitle ? (
            <Text size="xs" c="dimmed">
              {subtitle}
            </Text>
          ) : null}
        </Stack>

        <Group gap="xs" wrap="nowrap">
          {controls}
          {href && linkLabel ? (
            <Tooltip label={linkLabel} withArrow>
              <ActionIcon
                component={Link}
                href={href}
                variant="default"
                radius="md"
                size={30}
                aria-label={linkLabel}
              >
                <ArrowUpRightIcon size={15} aria-hidden />
              </ActionIcon>
            </Tooltip>
          ) : null}
        </Group>
      </Group>

      <Box style={{ flex: 1, minWidth: 0 }}>{children}</Box>
    </Card>
  );
}
