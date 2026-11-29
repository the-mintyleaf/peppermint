"use client";

import { Paper } from "@peppermint/ui";
import { FormHandler } from "@/components/framework/FormHandler";
import { PageGap } from "@/components/templates/PageGap";
import { configPageProps } from "../../templateprops";
import { WodaReferenceHeader } from "../WodaReferenceHeader";
import type { WodaPageProps } from "./WodaPage.types";
import classes from "./WodaPage.module.css";

/**
 * One printed WODA letter: the A4 sheet, the gap the pre-printed ward letterhead
 * occupies, the optional reference/dispatch lines beneath it, and the footer gap.
 */
export function WodaPage({ children }: WodaPageProps) {
  const form = FormHandler.useForm();

  return (
    <Paper radius={0} p=".6in" className={classes.root} {...configPageProps}>
      <PageGap position="top" />
      <WodaReferenceHeader values={form.values} />
      {children}
      <PageGap position="bottom" />
    </Paper>
  );
}
