"use client";

import { Column, PageFrame } from "../components/PageFrame";
import { ClassicHeader } from "../components/Personal";
import { SectionList } from "../components/SectionBlock";
import type { CvLayoutProps } from "../StudentCv.types";
import { paginateSections } from "../StudentCv.utils";

/** Single column. Page 1 opens with the name, contact line and photo. */
export function ClassicLayout({ content, photoUrl }: CvLayoutProps) {
  return paginateSections(content).map((keys, i) => (
    <PageFrame key={i} page={i + 1}>
      <Column page={i + 1} variant="classic">
        {i === 0 ? (
          <ClassicHeader personal={content.personal} photoUrl={photoUrl} />
        ) : null}
        <SectionList keys={keys} content={content} />
      </Column>
    </PageFrame>
  ));
}
