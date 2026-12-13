"use client";

import { useState } from "react";
import { Modal } from "@peppermint/ui";
import { useCreateTemplate } from "../../checklists.hooks";
import { TemplateForm } from "../../form/TemplateForm";
import { toCreateTemplatePayload } from "../../form/TemplateForm.utils";
import { TemplateDrawer } from "../TemplateDrawer";
import type { NewTemplateFlowProps } from "./NewTemplateFlow.types";

/**
 * Author a workflow template without leaving where you are: name it (country
 * preset), then its drawer opens to add the steps and publish. Started from the
 * journey checklist chooser, so an Admin who finds no list for a destination
 * can write one on the spot — once published it appears in that chooser.
 *
 * Admin-only by contract; the caller gates the entry point.
 */
export function NewTemplateFlow({
  opened,
  onClose,
  countryId = null,
  makeDefault = false,
}: NewTemplateFlowProps) {
  // Kept after closing so the drawer can play its exit animation with content.
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const createMutation = useCreateTemplate();

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title="New workflow template"
        size="lg"
      >
        <TemplateForm
          isLoading={createMutation.isPending}
          createDefaults={{
            country: countryId,
            is_default: makeDefault && countryId !== null,
          }}
          onSubmit={(values) => {
            createMutation.mutate(toCreateTemplatePayload(values), {
              onSuccess: (template) => {
                onClose();
                // Straight on to its steps — a template with none can't be applied.
                setCreatedId(template.id);
                setDrawerOpen(true);
              },
            });
          }}
        />
      </Modal>
      <TemplateDrawer
        templateId={createdId}
        opened={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
