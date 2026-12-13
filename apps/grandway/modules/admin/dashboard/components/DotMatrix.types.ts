export interface DotMatrixColumn {
  key: string;
  label: string;
  value: number;
  /** Mantine colour name (`"violet"`, `"brand"`). Resolved to shade 6. */
  color: string;
}

export interface DotMatrixProps {
  columns: DotMatrixColumn[];
  /** Dots per column, top to bottom. */
  rows: number;
  /** Dots per column, side by side. More dots = finer steps between values. */
  dotsWide?: number;
  /** Print each column's value under it and show its label on hover. */
  showValues?: boolean;
  /** Read aloud in place of the dots. Name the subject and the figures. */
  ariaLabel: string;
}
