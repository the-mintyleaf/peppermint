import type { ReactNode } from "react";

import type { ProfilePanelHeaderProps } from "../ProfilePanelHeader";

export interface ProfileSectionCardProps extends ProfilePanelHeaderProps {
  /** Anchor id, so a link or a quick action can scroll to this card. */
  id?: string;
  children: ReactNode;
}
