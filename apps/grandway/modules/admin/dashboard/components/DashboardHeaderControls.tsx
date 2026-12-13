"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Button,
  Group,
  Select,
  TextInput,
  Tooltip,
} from "@peppermint/ui";
import { ArrowClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowClockwise";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { useCapabilities } from "@/config/access";
import { useCountries } from "@/modules/admin/institutions/institutions.hooks";
import { DASHBOARD_LINKS } from "../dashboard.links";
import type { DashboardHeaderControlsProps } from "./DashboardHeaderControls.types";

const FISCAL_YEAR_PATTERN = /^\d{4}\/\d{2}$/;

/**
 * The header's controls: the two live filters (`fiscal_year` + destination
 * `country`), Refresh, and the page's one primary action.
 *
 * `fiscal_year` is validated (`YYYY/YY`) before it is committed — the filters
 * feed every request on the page, so committing each keystroke would fire them
 * all per key and 400 on every half-typed value. Only a complete label, or an
 * empty string to clear, reaches the parent.
 *
 * "New applicant" is the primary action and is drawn only for accounts that
 * may create one. "New lead" sits beside it as a secondary button and opens
 * the lead board with its "Add lead" form already open — a lead has no create
 * route of its own.
 */
export function DashboardHeaderControls({
  fiscalYear,
  country,
  onFiscalYearChange,
  onCountryChange,
  onRefresh,
}: DashboardHeaderControlsProps) {
  const { applicantCreate: canCreateApplicant, leads: canWorkLeads } =
    useCapabilities();
  const { data: countries, isLoading: isLoadingCountries } = useCountries();

  // "Adjust state when a prop changes" via a render-time comparison (React's documented
  // alternative to an effect) — keeps the input in sync if `fiscalYear` is cleared/changed
  // from outside (browser back/forward) without re-committing a value mid-type.
  const [localFiscalYear, setLocalFiscalYear] = useState(fiscalYear);
  const [committedFiscalYear, setCommittedFiscalYear] = useState(fiscalYear);
  if (fiscalYear !== committedFiscalYear) {
    setCommittedFiscalYear(fiscalYear);
    setLocalFiscalYear(fiscalYear);
  }

  const isFiscalYearValid =
    localFiscalYear === "" || FISCAL_YEAR_PATTERN.test(localFiscalYear);

  const handleFiscalYearChange = (value: string) => {
    setLocalFiscalYear(value);
    if (value === "" || FISCAL_YEAR_PATTERN.test(value)) {
      onFiscalYearChange(value);
    }
  };

  const countryOptions = (countries ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <Group gap="xs" align="center">
      <TextInput
        w={120}
        aria-label="Fiscal year (format YYYY/YY)"
        placeholder="FY 2082/83"
        // A boolean error keeps the red outline without pushing the row down
        // with a message; the placeholder documents the format.
        error={isFiscalYearValid ? undefined : true}
        value={localFiscalYear}
        onChange={(event) => handleFiscalYearChange(event.currentTarget.value)}
      />
      <Select
        w={180}
        aria-label="Destination country"
        placeholder="All countries"
        data={countryOptions}
        value={country || null}
        onChange={(value) => onCountryChange(value ?? "")}
        disabled={isLoadingCountries}
        clearable
        searchable
      />
      <Tooltip label="Refresh" withArrow>
        <ActionIcon
          variant="default"
          size={36}
          aria-label="Refresh the dashboard"
          onClick={onRefresh}
        >
          <ArrowClockwiseIcon size={16} aria-hidden />
        </ActionIcon>
      </Tooltip>
      {canWorkLeads ? (
        <Button
          component={Link}
          href={DASHBOARD_LINKS.newLead}
          variant="default"
          rightSection={<PlusIcon size={14} aria-hidden />}
        >
          New lead
        </Button>
      ) : null}
      {canCreateApplicant ? (
        <Button
          component={Link}
          href={DASHBOARD_LINKS.newApplicant}
          rightSection={<PlusIcon size={14} aria-hidden />}
        >
          New applicant
        </Button>
      ) : null}
    </Group>
  );
}
