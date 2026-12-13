"use client";

import { Column, PageFrame } from "../components/PageFrame";
import {
  CvName,
  CvPhoto,
  RunningHeader,
  SidebarPersonal,
} from "../components/Personal";
import { SectionList } from "../components/SectionBlock";
import type { CvLayoutProps } from "../StudentCv.types";
import {
  MODERN_SIDEBAR_SECTIONS,
  paginateSections,
  sidebarSections,
} from "../StudentCv.utils";

/** Page 1's tinted sidebar: photo, personal details, skills, languages & tests. */
function Sidebar({ content, photoUrl }: CvLayoutProps) {
  return (
    <Column page={1} variant="sidebar">
      <CvPhoto photoUrl={photoUrl} shape="circle" />
      <SidebarPersonal personal={content.personal} />
      <SectionList keys={sidebarSections(content)} content={content} compact />
    </Column>
  );
}

/**
 * Two columns on page 1 (sidebar + main), full width from page 2 with a running
 * header. The sidebar's sections never start a page: they are not in the main flow.
 */
export function ModernLayout({ content, photoUrl }: CvLayoutProps) {
  const name = content.personal.full_name;
  const pages = paginateSections(content, MODERN_SIDEBAR_SECTIONS);
  return pages.map((keys, i) => (
    <PageFrame key={i} page={i + 1}>
      {i === 0 ? <Sidebar content={content} photoUrl={photoUrl} /> : null}
      <Column page={i + 1} variant={i === 0 ? "main" : "wide"}>
        {i === 0 ? <CvName name={name} /> : <RunningHeader name={name} />}
        <SectionList keys={keys} content={content} />
      </Column>
    </PageFrame>
  ));
}
