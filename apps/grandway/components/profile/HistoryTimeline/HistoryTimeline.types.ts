import type { HistoryTableProps } from "../HistoryTable";

export interface HistoryTimelineProps extends HistoryTableProps {
  /**
   * How many entries show before "Show all". Omit to show every entry. The
   * rest are already loaded; this only keeps a side column short.
   */
  initialCount?: number;
}
