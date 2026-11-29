"use client";

import {
  Checkbox,
  DateInput,
  Grid,
  Select,
  Stack,
  Switch,
  TagsInput,
  Text,
  TextInput,
  Textarea,
} from "@peppermint/ui";
import { useFormInstance } from "@peppermint/admin";

import { bindClipboardFields } from "@/modules/admin/clipboard";

import { DocumentPhotoField } from "../../components/DocumentPhotoField";
import { CvListEditor } from "./components/CvListEditor";
import { CV_LANGUAGE_LEVEL_LABELS } from "./cvBuilderContent";
import type {
  CvBuilderFormValues,
  CvEntryField,
  CvPersonalSectionProps,
  CvSectionProps,
} from "./CvBuilderForm.types";

type Entry = Record<string, unknown>;
const text = (value: unknown) => (typeof value === "string" ? value : "");
const joinParts = (...parts: unknown[]) =>
  parts
    .map(text)
    .filter((part) => part.trim() !== "")
    .join(", ");
const yearRange = (start: unknown, end: unknown) =>
  [start, end].filter((y) => typeof y === "number").join("–");

const SUMMARY_SOFT_LIMIT = 600;

export function CvPersonalSection({
  applicantId,
  studentName,
  disabled,
}: CvPersonalSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const clip = bindClipboardFields(form, { family: "cv", disabled });
  const field = (name: string) => form.getInputProps(`personal.${name}`);
  return (
    <Stack gap="md">
      <DocumentPhotoField applicantId={applicantId} name={studentName} />
      <Grid gap="sm">
        <Grid.Col span={12}>
          <TextInput
            label="Full name"
            required
            disabled={disabled}
            {...field("full_name")}
            {...clip("personal.full_name", "Full name")}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <TextInput
            label="Email"
            type="email"
            disabled={disabled}
            {...field("email")}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <TextInput label="Phone" disabled={disabled} {...field("phone")} />
        </Grid.Col>
        <Grid.Col span={12}>
          <TextInput
            label="Address"
            placeholder="Birendranagar-5, Surkhet, Nepal"
            disabled={disabled}
            {...field("address")}
            {...clip("personal.address", "Address")}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <DateInput
            label="Date of birth"
            valueFormat="D MMM YYYY"
            clearable
            disabled={disabled}
            popoverProps={{ zIndex: 300 }}
            {...field("date_of_birth")}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <TextInput
            label="Nationality"
            disabled={disabled}
            {...field("nationality")}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Select
            label="Gender"
            description="Printed only when filled in."
            data={["Male", "Female", "Other"]}
            clearable
            disabled={disabled}
            comboboxProps={{ zIndex: 300 }}
            {...field("gender")}
            onChange={(value) =>
              form.setFieldValue("personal.gender", value ?? "")
            }
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <TextInput
            label="Passport no."
            description="Printed only when filled in."
            disabled={disabled}
            {...field("passport_number")}
          />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

export function CvSummarySection({ disabled }: CvSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  const clip = bindClipboardFields(form, { family: "cv", disabled });
  const length = form.values.summary.length;
  return (
    <Stack gap={4}>
      <Textarea
        label="Summary"
        description="Two to four sentences: who they are, what they studied, what they want to study next."
        autosize
        minRows={5}
        disabled={disabled}
        {...form.getInputProps("summary")}
        {...clip("summary", "Summary", { multiline: true })}
      />
      <Text
        size="xs"
        c={length > SUMMARY_SOFT_LIMIT ? "red" : "dimmed"}
        ta="right"
      >
        {length} / {SUMMARY_SOFT_LIMIT} characters
        {length > SUMMARY_SOFT_LIMIT ? " (long for one page)" : ""}
      </Text>
    </Stack>
  );
}

const EDUCATION_FIELDS: CvEntryField[] = [
  {
    name: "qualification",
    label: "Qualification",
    kind: "text",
    required: true,
    placeholder: "Bachelor of Business Studies",
    span: 6,
    clipboard: true,
  },
  {
    name: "institution",
    label: "Institution",
    kind: "text",
    required: true,
    placeholder: "Tribhuvan University",
    span: 4,
    clipboard: true,
  },
  {
    name: "country",
    label: "Country",
    kind: "text",
    placeholder: "Nepal",
    span: 2,
  },
  { name: "start_year", label: "Start year (A.D.)", kind: "year", span: 2 },
  { name: "end_year", label: "End year (A.D.)", kind: "year", span: 2 },
  {
    name: "result",
    label: "Result",
    kind: "text",
    placeholder: "GPA 3.4",
    span: 2,
  },
];

export function CvEducationSection({ disabled }: CvSectionProps) {
  return (
    <CvListEditor
      path="educations"
      noun="education"
      fields={EDUCATION_FIELDS}
      blank={() => ({
        qualification: "",
        institution: "",
        country: "",
        start_year: null,
        end_year: null,
        result: "",
      })}
      summarize={(e: Entry) =>
        joinParts(
          e.qualification,
          e.institution,
          yearRange(e.start_year, e.end_year),
        )
      }
      emptyText="No education yet. Leave it empty and this section won't print."
      disabled={disabled}
      renderNote={(e: Entry) =>
        text(e.converted_from_bs) ? (
          <Text size="xs" c="yellow.8" mt={4}>
            Converted from B.S. {text(e.converted_from_bs)}. Check the years.
          </Text>
        ) : null
      }
    />
  );
}

const EXPERIENCE_FIELDS: CvEntryField[] = [
  {
    name: "job_title",
    label: "Job title",
    kind: "text",
    required: true,
    placeholder: "Sales Assistant",
    span: 3,
    clipboard: true,
  },
  {
    name: "employer",
    label: "Employer",
    kind: "text",
    required: true,
    placeholder: "Bhatbhateni Supermarket",
    span: 3,
    clipboard: true,
  },
  {
    name: "location",
    label: "Location",
    kind: "text",
    placeholder: "Kathmandu",
    span: 2,
  },
  { name: "start", label: "Start", kind: "month", span: 2 },
  {
    name: "end",
    label: "End",
    kind: "month",
    span: 2,
    disabledWhen: (entry) => entry.is_current === true,
  },
  {
    name: "responsibilities",
    label: "Responsibilities",
    kind: "textarea",
    description: "One per line. Each prints as a bullet.",
    span: 6,
    clipboard: true,
  },
];

export function CvExperienceSection({ disabled }: CvSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  return (
    <CvListEditor
      path="experiences"
      noun="job"
      fields={EXPERIENCE_FIELDS}
      blank={() => ({
        job_title: "",
        employer: "",
        location: "",
        start: "",
        end: "",
        is_current: false,
        responsibilities: "",
      })}
      summarize={(e: Entry) => joinParts(e.job_title, e.employer)}
      emptyText="No work experience yet. Leave it empty and this section won't print."
      disabled={disabled}
      renderExtra={(index) => (
        <Checkbox
          label="They currently work here"
          disabled={disabled}
          {...form.getInputProps(`experiences.${index}.is_current`, {
            type: "checkbox",
          })}
          onChange={(event) => {
            form.setFieldValue(
              `experiences.${index}.is_current`,
              event.currentTarget.checked,
            );
            if (event.currentTarget.checked)
              form.setFieldValue(`experiences.${index}.end`, "");
          }}
        />
      )}
    />
  );
}

export function CvSkillsSection({ disabled }: CvSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  return (
    <TagsInput
      label="Skills"
      description="Type a skill and press Enter."
      placeholder="MS Excel, Customer service, Teamwork"
      clearable
      disabled={disabled}
      comboboxProps={{ zIndex: 300 }}
      {...form.getInputProps("skills")}
    />
  );
}

const LANGUAGE_FIELDS: CvEntryField[] = [
  {
    name: "language",
    label: "Language",
    kind: "text",
    required: true,
    placeholder: "Japanese",
    span: 4,
  },
  {
    name: "level",
    label: "Level",
    kind: "select",
    span: 2,
    options: Object.entries(CV_LANGUAGE_LEVEL_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  },
];

const TEST_FIELDS: CvEntryField[] = [
  {
    name: "test",
    label: "Test",
    kind: "text",
    required: true,
    placeholder: "IELTS Academic",
    span: 3,
  },
  {
    name: "overall",
    label: "Overall",
    kind: "text",
    required: true,
    placeholder: "6.5",
    span: 1,
  },
  {
    name: "test_date",
    label: "Test date",
    kind: "text",
    placeholder: "2024-03-12",
    span: 2,
  },
  { name: "listening", label: "Listening", kind: "text", span: 1 },
  { name: "reading", label: "Reading", kind: "text", span: 1 },
  { name: "writing", label: "Writing", kind: "text", span: 1 },
  { name: "speaking", label: "Speaking", kind: "text", span: 1 },
  {
    name: "certificate_number",
    label: "Certificate no.",
    kind: "text",
    span: 2,
  },
];

export function CvLanguagesSection({ disabled }: CvSectionProps) {
  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Text size="sm" fw={600}>
          Languages
        </Text>
        <CvListEditor
          path="languages"
          noun="language"
          fields={LANGUAGE_FIELDS}
          blank={() => ({ language: "", level: "" })}
          summarize={(l: Entry) =>
            joinParts(
              l.language,
              CV_LANGUAGE_LEVEL_LABELS[
                text(l.level) as keyof typeof CV_LANGUAGE_LEVEL_LABELS
              ],
            )
          }
          emptyText="No languages yet."
          disabled={disabled}
        />
      </Stack>
      <Stack gap="xs">
        <Text size="sm" fw={600}>
          Language tests
        </Text>
        <CvListEditor
          path="language_tests"
          noun="test"
          fields={TEST_FIELDS}
          blank={() => ({
            test: "",
            overall: "",
            listening: "",
            reading: "",
            writing: "",
            speaking: "",
            test_date: "",
            certificate_number: "",
          })}
          summarize={(t: Entry) =>
            joinParts(t.test, text(t.overall) && `Overall ${text(t.overall)}`)
          }
          emptyText="No test results yet. Leave it empty and they won't print."
          disabled={disabled}
        />
      </Stack>
    </Stack>
  );
}

const TRAINING_FIELDS: CvEntryField[] = [
  {
    name: "title",
    label: "Title",
    kind: "text",
    required: true,
    placeholder: "Basic Computer Course",
    span: 3,
    clipboard: true,
  },
  {
    name: "provider",
    label: "Provider",
    kind: "text",
    placeholder: "CTEVT",
    span: 2,
    clipboard: true,
  },
  { name: "year", label: "Year", kind: "year", span: 1 },
];

export function CvTrainingSection({ disabled }: CvSectionProps) {
  return (
    <CvListEditor
      path="trainings"
      noun="training"
      fields={TRAINING_FIELDS}
      blank={() => ({ title: "", provider: "", year: null })}
      summarize={(t: Entry) =>
        joinParts(
          t.title,
          t.provider,
          typeof t.year === "number" ? String(t.year) : "",
        )
      }
      emptyText="No training or certificates yet. Leave it empty and this section won't print."
      disabled={disabled}
    />
  );
}

const REFERENCE_FIELDS: CvEntryField[] = [
  {
    name: "name",
    label: "Name",
    kind: "text",
    required: true,
    span: 3,
    clipboard: true,
  },
  {
    name: "position",
    label: "Position",
    kind: "text",
    placeholder: "Principal",
    span: 3,
    clipboard: true,
  },
  {
    name: "organisation",
    label: "Organisation",
    kind: "text",
    span: 6,
    clipboard: true,
  },
  { name: "email", label: "Email", kind: "text", span: 3 },
  { name: "phone", label: "Phone", kind: "text", span: 3 },
];

export function CvReferencesSection({ disabled }: CvSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  return (
    <Stack gap="md">
      <Switch
        label="Print “Available on request” instead"
        disabled={disabled}
        {...form.getInputProps("references_on_request", { type: "checkbox" })}
      />
      {form.values.references_on_request ? null : (
        <CvListEditor
          path="references"
          noun="reference"
          fields={REFERENCE_FIELDS}
          blank={() => ({
            name: "",
            position: "",
            organisation: "",
            email: "",
            phone: "",
          })}
          summarize={(r: Entry) =>
            joinParts(r.name, r.position, r.organisation)
          }
          emptyText="No references yet. Leave it empty and this section won't print."
          disabled={disabled}
        />
      )}
    </Stack>
  );
}

const CUSTOM_FIELDS: CvEntryField[] = [
  {
    name: "heading",
    label: "Heading",
    kind: "text",
    required: true,
    span: 4,
    clipboard: true,
  },
  { name: "year", label: "Year", kind: "year", span: 2 },
  {
    name: "detail",
    label: "Detail",
    kind: "textarea",
    span: 6,
    clipboard: true,
  },
];

export function CvCustomSection({ disabled }: CvSectionProps) {
  const { form } = useFormInstance<CvBuilderFormValues>();
  return (
    <Stack gap="md">
      <TextInput
        label="Section title"
        placeholder="Awards, Volunteering, Hobbies…"
        disabled={disabled}
        {...form.getInputProps("custom.title")}
      />
      <CvListEditor
        path="custom.entries"
        noun="entry"
        fields={CUSTOM_FIELDS}
        blank={() => ({ heading: "", detail: "", year: null })}
        summarize={(e: Entry) =>
          joinParts(e.heading, typeof e.year === "number" ? String(e.year) : "")
        }
        emptyText="No entries yet. Leave it empty and this section won't print."
        disabled={disabled}
      />
    </Stack>
  );
}
