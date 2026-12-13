import type { ReactNode } from "react";

export interface DashboardCardProps {
  title: string;
  /** One quiet line under the title. */
  subtitle?: string;
  /** The page this card summarises. Renders the arrow link in the header. */
  href?: string;
  /** Accessible name of that link, e.g. "Open applicants". Required with `href`. */
  linkLabel?: string;
  /** Header controls (a view switch), left of the arrow link. */
  controls?: ReactNode;
  children: ReactNode;
}
