import type { ChecklistTemplate } from "@/modules/admin/checklists/checklists.types";
import type { ChecklistStart } from "../../../applicantJourneys.types";
import type { ChecklistChoiceValues } from "./ChecklistChoiceField.types";

export const CHECKLIST_BLANK = "blank";
export const CHECKLIST_LATER = "later";

/** A template with no live steps can't be applied (`CHECKLISTS_TEMPLATE_HAS_NO_ITEMS`). */
export function activeStepCount(template: ChecklistTemplate): number {
  return template.items.filter((item) => item.is_active).length;
}

/**
 * The saved checklists that fit a destination: that country's own (the
 * standard one first), then the general ones with no country. Templates with
 * no steps are left out — applying one is refused.
 */
export function checklistsForCountry(
  templates: ChecklistTemplate[],
  country: string,
) {
  const key = country.trim().toLowerCase();
  const usable = templates.filter((t) => activeStepCount(t) > 0);
  const forCountry = key
    ? usable
        .filter((t) => t.country?.name.toLowerCase() === key)
        .sort(
          (a, b) =>
            Number(b.is_default) - Number(a.is_default) ||
            a.display_order - b.display_order,
        )
    : [];
  return {
    forCountry,
    general: usable.filter((t) => !t.country),
    standard: forCountry.find((t) => t.is_default) ?? null,
    // Counted over every template, step-less ones too: the country may only
    // hold one default, applicable or not.
    hasDefault:
      Boolean(key) &&
      templates.some(
        (t) => t.is_default && t.country?.name.toLowerCase() === key,
      ),
  };
}

/** What a country pick preselects: its standard checklist, else nothing (the operator chooses). */
export function preselectedChecklist(
  templates: ChecklistTemplate[],
  country: string,
): string {
  return checklistsForCountry(templates, country).standard?.id ?? "";
}

export function defaultBlankTitle(country: string): string {
  return country ? `${country} checklist` : "Journey checklist";
}

/** Form choice → what `startJourneyChecklist` does with it. */
export function toChecklistStart(
  values: ChecklistChoiceValues,
): ChecklistStart {
  if (!values.checklist || values.checklist === CHECKLIST_LATER) {
    return { kind: "later" };
  }
  if (values.checklist === CHECKLIST_BLANK) {
    return {
      kind: "blank",
      title:
        values.checklist_title.trim() ||
        defaultBlankTitle(values.target_country),
    };
  }
  return { kind: "template", templateId: values.checklist };
}
