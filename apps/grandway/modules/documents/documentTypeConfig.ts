import type { DocumentType, DocumentTypeConfig } from "./documents.types";
import { UnavailableTemplate } from "./components/UnavailableTemplate";
import type { SchemaFormComponent } from "./components/WodaForm";
import {
  WODA_VARIANTS,
  BANK_INSTITUTIONS,
  LOR_INSTITUTIONS,
  MOI_INSTITUTIONS,
} from "./documentTypeDefinitions";
import {
  CertificateConfigBar,
  CertificateForm,
  CertificateTemplate,
} from "./document-types/student-certificate";
import {
  CvBuilderConfigBar,
  CvBuilderForm,
  CvTemplate,
} from "./document-types/student-cv";
import {
  CvStandardForm,
  CvStandardTemplate,
} from "./document-types/student-cv-standard";
import {
  CvExtendedForm,
  CvExtendedTemplate,
} from "./document-types/student-cv-extended";
import {
  CvEuropassForm,
  CvEuropassTemplate,
  CvEuropassConfigBar,
} from "./document-types/student-cv-europass";
import {
  WodaAddressForm,
  WodaAddressTemplate,
} from "./document-types/woda-address";
import { WodaDobForm, WodaDobTemplate } from "./document-types/woda-dob";
import {
  WodaFiscalForm,
  WodaFiscalTemplate,
} from "./document-types/woda-fiscal";
import {
  WodaIncomeForm,
  WodaIncomeTemplate,
} from "./document-types/woda-income";
import {
  WodaMigrationForm,
  WodaMigrationTemplate,
} from "./document-types/woda-migration";
import {
  WodaOccupationForm,
  WodaOccupationTemplate,
} from "./document-types/woda-occupation";
import {
  WodaRelationshipForm,
  WodaRelationshipTemplate,
} from "./document-types/woda-relationship";
import {
  WodaSurnameForm,
  WodaSurnameTemplate,
} from "./document-types/woda-surname";
import {
  WodaTaxClearanceForm,
  WodaTaxClearanceTemplate,
} from "./document-types/woda-tax-clearance";
import {
  WodaAgricultureIncomeForm,
  WodaAgricultureIncomeTemplate,
} from "./document-types/woda-agriculture-income";
import {
  WodaAffidavitFinancialForm,
  WodaAffidavitFinancialTemplate,
} from "./document-types/woda-affidavit-financial";
import {
  WodaFamilyForm,
  WodaFamilyTemplate,
} from "./document-types/woda-family";
import {
  WodaEnglishDobForm,
  WodaEnglishDobTemplate,
} from "./document-types/woda-english-dob";
import {
  WodaEnglishRelationshipForm,
  WodaEnglishRelationshipTemplate,
} from "./document-types/woda-english-relationship";
import {
  WodaEnglishIncomeForm,
  WodaEnglishIncomeTemplate,
} from "./document-types/woda-english-income";
import { BankConfigBar } from "./document-types/bank-config-bar";
import { WodaConfigBar } from "./document-types/woda-config-bar";
import {
  LetterConfigBar,
  PageLayoutConfigBar,
} from "./document-types/page-layout-config-bar";
import {
  MoiGlobalCollege,
  MoiJanajagriti,
  MoiVinayak,
  MoiReliance,
  MoiBheriNursing,
  MoiTemplate,
} from "./document-types/moi";
import {
  LorJanajagriti,
  LorBageshwariChief,
  LorBageshwariHod,
  LorShiva,
  LorKcmit,
  LorTriChandra,
  LorMonastic,
  LorOmHealth,
  LorAtlantic,
  LorModelTechnical,
  LorNepalgunj,
  LorTemplate,
} from "./document-types/lor";
import {
  BigyalaxmiCertificateForm,
  BigyalaxmiCertificateTemplate,
} from "./document-types/bank-bigyalaxmi-certificate";
import {
  BigyalaxmiStatementForm,
  BigyalaxmiStatementTemplate,
} from "./document-types/bank-bigyalaxmi-statement";
import {
  BirendranagarCertificateForm,
  BirendranagarCertificateTemplate,
} from "./document-types/bank-birendranagar-certificate";
import {
  BirendranagarStatementForm,
  BirendranagarStatementTemplate,
} from "./document-types/bank-birendranagar-statement";
import {
  HimchuliCertificateForm,
  HimchuliCertificateTemplate,
} from "./document-types/bank-himchuli-certificate";
import {
  HimchuliStatementForm,
  HimchuliStatementTemplate,
} from "./document-types/bank-himchuli-statement";
import {
  JanautthanCertificateForm,
  JanautthanCertificateTemplate,
} from "./document-types/bank-janautthan-certificate";
import {
  JanautthanStatementForm,
  JanautthanStatementTemplate,
} from "./document-types/bank-janautthan-statement";
import {
  KarnaliCertificateForm,
  KarnaliCertificateTemplate,
} from "./document-types/bank-karnali-certificate";
import {
  KarnaliStatementForm,
  KarnaliStatementTemplate,
} from "./document-types/bank-karnali-statement";
import {
  MataBageshworiCertificateForm,
  MataBageshworiCertificateTemplate,
} from "./document-types/bank-mata-bageshwori-certificate";
import {
  MataBageshworiStatementForm,
  MataBageshworiStatementTemplate,
} from "./document-types/bank-mata-bageshwori-statement";
import {
  NarayanCertificateForm,
  NarayanCertificateTemplate,
} from "./document-types/bank-narayan-certificate";
import {
  NarayanStatementForm,
  NarayanStatementTemplate,
} from "./document-types/bank-narayan-statement";
import {
  ShahabhagiCertificateForm,
  ShahabhagiCertificateTemplate,
} from "./document-types/bank-shahabhagi-certificate";
import {
  ShahabhagiStatementForm,
  ShahabhagiStatementTemplate,
} from "./document-types/bank-shahabhagi-statement";
import {
  SumnimaCertificateForm,
  SumnimaCertificateTemplate,
} from "./document-types/bank-sumnima-certificate";
import {
  SumnimaStatementForm,
  SumnimaStatementTemplate,
} from "./document-types/bank-sumnima-statement";
import {
  TribeniCertificateForm,
  TribeniCertificateTemplate,
} from "./document-types/bank-tribeni-certificate";
import {
  TribeniStatementForm,
  TribeniStatementTemplate,
} from "./document-types/bank-tribeni-statement";
import {
  VyasCertificateForm,
  VyasCertificateTemplate,
} from "./document-types/bank-vyas-certificate";
import {
  VyasStatementForm,
  VyasStatementTemplate,
} from "./document-types/bank-vyas-statement";

const wodaComponents: Record<
  (typeof WODA_VARIANTS)[number]["slug"],
  Pick<DocumentTypeConfig, "Template" | "formModalSize"> & {
    Form: SchemaFormComponent;
  }
> = {
  "woda-address": { Form: WodaAddressForm, Template: WodaAddressTemplate },
  "woda-dob": { Form: WodaDobForm, Template: WodaDobTemplate },
  "woda-fiscal": { Form: WodaFiscalForm, Template: WodaFiscalTemplate },
  "woda-income": { Form: WodaIncomeForm, Template: WodaIncomeTemplate },
  "woda-migration": {
    Form: WodaMigrationForm,
    Template: WodaMigrationTemplate,
  },
  "woda-occupation": {
    Form: WodaOccupationForm,
    Template: WodaOccupationTemplate,
  },
  "woda-relationship": {
    Form: WodaRelationshipForm,
    Template: WodaRelationshipTemplate,
  },
  "woda-surname": { Form: WodaSurnameForm, Template: WodaSurnameTemplate },
  "woda-tax-clearance": {
    Form: WodaTaxClearanceForm,
    Template: WodaTaxClearanceTemplate,
  },
  "woda-agriculture-income": {
    Form: WodaAgricultureIncomeForm,
    Template: WodaAgricultureIncomeTemplate,
  },
  "woda-affidavit-financial": {
    Form: WodaAffidavitFinancialForm,
    Template: WodaAffidavitFinancialTemplate,
  },
  "woda-family": { Form: WodaFamilyForm, Template: WodaFamilyTemplate },
  "woda-english-dob": {
    Form: WodaEnglishDobForm,
    Template: WodaEnglishDobTemplate,
  },
  "woda-english-relationship": {
    Form: WodaEnglishRelationshipForm,
    Template: WodaEnglishRelationshipTemplate,
  },
  "woda-english-income": {
    Form: WodaEnglishIncomeForm,
    Template: WodaEnglishIncomeTemplate,
    // Six-column income table — the default "xl" modal squeezes every cell.
    formModalSize: "80rem",
  },
};

const bankCertificateComponents = {
  bigyalaxmi: {
    Form: BigyalaxmiCertificateForm,
    Template: BigyalaxmiCertificateTemplate,
  },
  birendranagar: {
    Form: BirendranagarCertificateForm,
    Template: BirendranagarCertificateTemplate,
  },
  himchuli: {
    Form: HimchuliCertificateForm,
    Template: HimchuliCertificateTemplate,
  },
  janautthan: {
    Form: JanautthanCertificateForm,
    Template: JanautthanCertificateTemplate,
  },
  karnali: {
    Form: KarnaliCertificateForm,
    Template: KarnaliCertificateTemplate,
  },
  "mata-bageshwori": {
    Form: MataBageshworiCertificateForm,
    Template: MataBageshworiCertificateTemplate,
  },
  narayan: {
    Form: NarayanCertificateForm,
    Template: NarayanCertificateTemplate,
  },
  shahabhagi: {
    Form: ShahabhagiCertificateForm,
    Template: ShahabhagiCertificateTemplate,
  },
  sumnima: {
    Form: SumnimaCertificateForm,
    Template: SumnimaCertificateTemplate,
  },
  tribeni: {
    Form: TribeniCertificateForm,
    Template: TribeniCertificateTemplate,
  },
  vyas: { Form: VyasCertificateForm, Template: VyasCertificateTemplate },
} as const;

const bankStatementComponents = {
  bigyalaxmi: {
    Form: BigyalaxmiStatementForm,
    Template: BigyalaxmiStatementTemplate,
  },
  birendranagar: {
    Form: BirendranagarStatementForm,
    Template: BirendranagarStatementTemplate,
  },
  himchuli: {
    Form: HimchuliStatementForm,
    Template: HimchuliStatementTemplate,
  },
  janautthan: {
    Form: JanautthanStatementForm,
    Template: JanautthanStatementTemplate,
  },
  karnali: { Form: KarnaliStatementForm, Template: KarnaliStatementTemplate },
  "mata-bageshwori": {
    Form: MataBageshworiStatementForm,
    Template: MataBageshworiStatementTemplate,
  },
  narayan: { Form: NarayanStatementForm, Template: NarayanStatementTemplate },
  shahabhagi: {
    Form: ShahabhagiStatementForm,
    Template: ShahabhagiStatementTemplate,
  },
  sumnima: { Form: SumnimaStatementForm, Template: SumnimaStatementTemplate },
  tribeni: { Form: TribeniStatementForm, Template: TribeniStatementTemplate },
  vyas: { Form: VyasStatementForm, Template: VyasStatementTemplate },
} as const;

const moiFormMap = {
  "moi-global-college": MoiGlobalCollege,
  "moi-janajagriti": MoiJanajagriti,
  "moi-vinayak": MoiVinayak,
  "moi-reliance": MoiReliance,
  "moi-bheri-nursing": MoiBheriNursing,
};

const moiRegistry = Object.fromEntries(
  MOI_INSTITUTIONS.map((inst): [string, DocumentTypeConfig] => [
    inst.slug,
    {
      type: inst.slug,
      label: inst.label,
      uniquePerStudent: false,
      requiresStudent: false,
      Form: moiFormMap[inst.slug],
      formSchema: moiFormMap[inst.slug].formSchema,
      Template: MoiTemplate,
      ConfigBar: LetterConfigBar,
    },
  ]),
) as Record<(typeof MOI_INSTITUTIONS)[number]["slug"], DocumentTypeConfig>;

const lorFormMap = {
  "lor-janajagriti": LorJanajagriti,
  "lor-bageshwari-chief": LorBageshwariChief,
  "lor-bageshwari-hod": LorBageshwariHod,
  "lor-shiva": LorShiva,
  "lor-kcmit": LorKcmit,
  "lor-tri-chandra": LorTriChandra,
  "lor-monastic": LorMonastic,
  "lor-om-health": LorOmHealth,
  "lor-atlantic": LorAtlantic,
  "lor-model-technical": LorModelTechnical,
  "lor-nepalgunj": LorNepalgunj,
};

const lorRegistry = Object.fromEntries(
  LOR_INSTITUTIONS.map((inst): [string, DocumentTypeConfig] => [
    inst.slug,
    {
      type: inst.slug,
      label: inst.label,
      uniquePerStudent: false,
      requiresStudent: false,
      Form: lorFormMap[inst.slug],
      formSchema: lorFormMap[inst.slug].formSchema,
      Template: LorTemplate,
      ConfigBar: LetterConfigBar,
    },
  ]),
) as Record<(typeof LOR_INSTITUTIONS)[number]["slug"], DocumentTypeConfig>;

const wodaRegistry = Object.fromEntries(
  WODA_VARIANTS.map((variant): [string, DocumentTypeConfig] => [
    variant.slug,
    {
      type: variant.slug,
      label: variant.label,
      uniquePerStudent: false,
      requiresStudent: false,
      // New Woda letters are authored against the 2026-10 layouts (the ward
      // office's current wording, and the English Country set). Older letters keep
      // their stored "1" and still render, because the templates recognise the
      // older content by its shape (`relatives` absent, blank wording fields) —
      // nothing branches on the version itself yet.
      templateVersion: "2",
      ...wodaComponents[variant.slug],
      formSchema: wodaComponents[variant.slug].Form.formSchema,
      // Which numbers print under the letterhead — a print choice, so it is a
      // Customizations setting rather than an Edit-fields one.
      ConfigBar: WodaConfigBar,
    },
  ]),
) as Record<(typeof WODA_VARIANTS)[number]["slug"], DocumentTypeConfig>;

const bankRegistry = Object.fromEntries(
  BANK_INSTITUTIONS.flatMap((bank) => {
    const certComponents = bankCertificateComponents[bank.slugKey];
    const stmtComponents = bankStatementComponents[bank.slugKey];

    if (!certComponents || !stmtComponents) {
      console.error(
        `Bank "${bank.label}" (${bank.slugKey}) is missing form/template components. ` +
          `Please add entries to bankCertificateComponents and bankStatementComponents.`,
      );
      return [];
    }

    const certificateSlug = `bank-${bank.slugKey}-certificate` as const;
    const statementSlug = `bank-${bank.slugKey}-statement` as const;

    return [
      [
        certificateSlug,
        {
          type: certificateSlug,
          label: `${bank.label} Certificate`,
          // Statement & certificate are created and deleted as a pair — one per bank.
          uniquePerStudent: true,
          requiresStudent: false,
          Form: certComponents.Form,
          Template: certComponents.Template,
          ConfigBar: BankConfigBar,
        },
      ],
      [
        statementSlug,
        {
          type: statementSlug,
          label: `${bank.label} Statement`,
          // Statement & certificate are created and deleted as a pair — one per bank.
          uniquePerStudent: true,
          requiresStudent: false,
          Form: stmtComponents.Form,
          Template: stmtComponents.Template,
          ConfigBar: BankConfigBar,
          // Opening width — the Account details tab. The form widens the modal itself
          // when the transactions sheet is showing (see `onModalSizeChange`).
          formModalSize: "lg",
        },
      ],
    ];
  }),
) as Record<
  | `bank-${(typeof BANK_INSTITUTIONS)[number]["slugKey"]}-certificate`
  | `bank-${(typeof BANK_INSTITUTIONS)[number]["slugKey"]}-statement`,
  DocumentTypeConfig
>;

export const documentTypeRegistry: Record<DocumentType, DocumentTypeConfig> = {
  "student-certificate": {
    type: "student-certificate",
    label: "Certificate",
    uniquePerStudent: true,
    requiresStudent: true,
    Form: CertificateForm,
    Template: CertificateTemplate,
    ConfigBar: CertificateConfigBar,
  },
  "student-cv": {
    type: "student-cv",
    label: "CV",
    uniquePerStudent: true,
    requiresStudent: true,
    Form: CvBuilderForm,
    Template: CvTemplate,
    ConfigBar: CvBuilderConfigBar,
    formModalSize: 960,
    // The builder's layout. Older (v1) CVs read as v2 defaults, so nothing branches on it.
    templateVersion: "2",
  },
  "student-cv-standard": {
    type: "student-cv-standard",
    label: "CV — Standard",
    uniquePerStudent: false,
    requiresStudent: true,
    Form: CvStandardForm,
    Template: CvStandardTemplate,
    ConfigBar: PageLayoutConfigBar,
  },
  "student-cv-extended": {
    type: "student-cv-extended",
    label: "CV — Extended",
    uniquePerStudent: false,
    requiresStudent: true,
    Form: CvExtendedForm,
    Template: CvExtendedTemplate,
    ConfigBar: PageLayoutConfigBar,
  },
  "student-cv-europass": {
    type: "student-cv-europass",
    label: "CV — Europass",
    uniquePerStudent: false,
    requiresStudent: true,
    Form: CvEuropassForm,
    Template: CvEuropassTemplate,
    ConfigBar: CvEuropassConfigBar,
  },
  ...wodaRegistry,
  ...lorRegistry,
  ...moiRegistry,
  ...bankRegistry,
};

export const documentTypeList = Object.values(documentTypeRegistry);

/**
 * A document's `template_key` is never validated by the backend against the registry
 * (`documents/INTEGRATION.md` §9), and the catalogue seed may not cover every slug this
 * build renders. An unknown slug therefore returns a safe fallback config (an "unavailable"
 * template + no form) rather than `undefined`, so renderers never crash on `.Template`.
 */
function makeFallbackConfig(type: DocumentType): DocumentTypeConfig {
  return {
    type,
    label: type,
    uniquePerStudent: false,
    requiresStudent: false,
    Form: () => null,
    Template: UnavailableTemplate,
  };
}

export function getDocumentTypeConfig(type: DocumentType): DocumentTypeConfig {
  return documentTypeRegistry[type] ?? makeFallbackConfig(type);
}

export function getDefaultLabel(type: DocumentType): string {
  return documentTypeRegistry[type]?.label ?? type;
}

/**
 * The `template_version` to create a document of this type with, or `undefined`
 * to take the backend's `"1"`. Only for **create** — an existing document keeps
 * the version it was authored for.
 */
export function getTemplateVersion(type: DocumentType): string | undefined {
  return documentTypeRegistry[type]?.templateVersion;
}
