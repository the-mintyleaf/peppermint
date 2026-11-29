import type { ReactNode } from "react";

export interface ManageLinkProps {
  /** The page where the records this picker lists are created or managed. */
  href: string;
  children: ReactNode;
}
