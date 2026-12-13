"use client";

import { Group, Stack, Text, Tooltip } from "@peppermint/ui";
import classes from "./DotMatrix.module.css";
import type { DotMatrixColumn, DotMatrixProps } from "./DotMatrix.types";

/** One dot's cell, in SVG units. The dot itself is drawn smaller than its cell. */
const CELL = 10;
const RADIUS = 3.4;

/**
 * How many of a column's dots are lit. Scaled against the tallest column, so
 * the shape answers "which is biggest". A non-zero value always lights at least
 * one dot — a stage holding one record must not look empty.
 */
function litDots(value: number, max: number, cells: number): number {
  if (value <= 0 || max <= 0) return 0;
  return Math.max(1, Math.round((value / max) * cells));
}

function ColumnDots({
  column,
  rows,
  dotsWide,
  lit,
}: {
  column: DotMatrixColumn;
  rows: number;
  dotsWide: number;
  lit: number;
}) {
  const dots = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < dotsWide; col += 1) {
      // Fills from the bottom row up, left to right within a row.
      const order = (rows - 1 - row) * dotsWide + col;
      const isLit = order < lit;
      dots.push(
        <circle
          key={`${row}-${col}`}
          cx={col * CELL + CELL / 2}
          cy={row * CELL + CELL / 2}
          r={RADIUS}
          className={isLit ? undefined : classes.empty}
          fill={isLit ? `var(--mantine-color-${column.color}-6)` : undefined}
        />,
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${dotsWide * CELL} ${rows * CELL}`}
      className={classes.svg}
      aria-hidden
    >
      {dots}
    </svg>
  );
}

/**
 * A column chart drawn in dots: one column per category, lit from the bottom in
 * proportion to its value. The dots are a shape, not a scale — exact figures are
 * printed under each column (`showValues`) or carried by the caller's own text,
 * and always by `ariaLabel`.
 */
export function DotMatrix({
  columns,
  rows,
  dotsWide = 1,
  dotSize,
  showValues = false,
  ariaLabel,
}: DotMatrixProps) {
  // A fixed dot size pins each column's width; otherwise columns flex.
  const columnStyle = dotSize
    ? { flex: "none", width: dotSize * dotsWide }
    : undefined;
  const max = Math.max(0, ...columns.map((column) => column.value));
  const cells = rows * dotsWide;

  return (
    <Group
      gap={dotsWide > 1 ? 6 : 0}
      wrap="nowrap"
      justify={dotSize ? "flex-end" : undefined}
      align="flex-start"
      role="img"
      aria-label={ariaLabel}
    >
      {columns.map((column) => {
        const dots = (
          <ColumnDots
            column={column}
            rows={rows}
            dotsWide={dotsWide}
            lit={litDots(column.value, max, cells)}
          />
        );

        if (!showValues) {
          return (
            <div
              key={column.key}
              className={classes.column}
              style={columnStyle}
            >
              {dots}
            </div>
          );
        }

        return (
          <Tooltip
            key={column.key}
            label={`${column.label}: ${column.value.toLocaleString()}`}
            withArrow
          >
            <Stack gap={6} className={classes.column} style={columnStyle}>
              {dots}
              <Text size="xs" fw={600} ta="center" aria-hidden>
                {column.value.toLocaleString()}
              </Text>
            </Stack>
          </Tooltip>
        );
      })}
    </Group>
  );
}
