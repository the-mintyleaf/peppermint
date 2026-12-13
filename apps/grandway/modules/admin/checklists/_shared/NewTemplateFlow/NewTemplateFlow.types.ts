export interface NewTemplateFlowProps {
  opened: boolean;
  onClose: () => void;
  /** Catalogue country id the new template is scoped to, when known. */
  countryId?: string | null;
  /** Start it as the country's standard list (only when it has none yet). */
  makeDefault?: boolean;
}
