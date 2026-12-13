"use client";

import Link from "next/link";
import {
  Box,
  Card,
  Group,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from "@peppermint/ui";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { DISPLAY_TRACKING, TYPE_FIGURE_LG } from "../dashboard.typeScale";
import classes from "./KpiCard.module.css";
import type { KpiCardProps } from "./KpiCard.types";

/**
 * One headline figure. The whole card is a link to the page that owns the
 * figure — an `<a>`, so it can be opened in a new tab and announces itself as a
 * link. The link text is the card's own content: label, figure, detail.
 */
export function KpiCard({
  label,
  icon: Icon,
  color,
  href,
  value,
  isPending,
  isError,
  detail,
  chart,
}: KpiCardProps) {
  const isUnreadable = isError || value === undefined;

  return (
    <Card
      component={Link}
      href={href}
      withBorder
      radius="lg"
      p="lg"
      h="100%"
      className={classes.card}
    >
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
          <ThemeIcon size={30} radius="md" variant="light" color={color}>
            <Icon size={17} aria-hidden />
          </ThemeIcon>
          <Text fz={15} fw={500} truncate>
            {label}
          </Text>
        </Group>
        <ArrowUpRightIcon size={16} className={classes.arrow} aria-hidden />
      </Group>

      <Group
        justify="space-between"
        align="flex-end"
        wrap="nowrap"
        gap="md"
        // Pinned to the bottom edge, so the four figures share one baseline
        // whatever the height of each chart.
        mt="auto"
        pt="xl"
      >
        <Stack gap={6} style={{ minWidth: 0 }}>
          {isPending ? (
            <Skeleton height={TYPE_FIGURE_LG.fz} width={88} radius="sm" />
          ) : (
            <Text {...TYPE_FIGURE_LG} style={DISPLAY_TRACKING}>
              {isUnreadable ? "—" : value.toLocaleString()}
            </Text>
          )}
          <Text size="xs" c="dimmed" truncate>
            {detail ? (
              <>
                <Text span fw={600} c={detail.color ?? "inherit"}>
                  {detail.value.toLocaleString()}
                </Text>{" "}
                {detail.label}
              </>
            ) : (
              // Holds the line's height so the figure does not jump when the
              // detail lands.
              " "
            )}
          </Text>
        </Stack>

        <Box style={{ flex: "none" }}>{chart}</Box>
      </Group>
    </Card>
  );
}
