"use client";

import {
  Stack,
  Button,
  Text,
  TextInput,
  DateInput,
  Textarea,
} from "@peppermint/ui";
import { useForm } from "@peppermint/ui";
import { bindClipboardFields } from "@/modules/admin/clipboard";
import { DocumentPhotoField } from "../../components/DocumentPhotoField";
import type { DocumentFormProps, CvContent } from "../../documents.types";
import { savedFormValues } from "../../utils/savedFormValues";

export function CvStandardForm({
  applicantId,
  studentFullData,
  initialContent,
  onSubmit,
  isLoading,
}: DocumentFormProps) {
  const form = useForm({
    initialValues: savedFormValues(
      {
        nationality: "Nepali",
        languages_known: "Nepali, English",
        passport_number: "",
        passport_issue_date: "",
        passport_expiry_date: "",
        ielts_overall: "",
        ielts_date: "",
        ielts_listening: "",
        ielts_reading: "",
        ielts_writing: "",
        ielts_speaking: "",
        skills: "",
      },
      // Edit fields opens with what this CV holds, not blank defaults.
      initialContent,
    ),
  });
  // Free-text fields only — not the dates, and not the IELTS band scores
  // (per-applicant numbers nobody reuses).
  const clip = bindClipboardFields(form, { family: "cv", disabled: isLoading });

  const handleSubmit = (values: typeof form.values) => {
    // Keep every saved key the form does not own (the page gaps among them).
    const content: CvContent = {
      ...(initialContent as CvContent | undefined),
      summary: studentFullData?.summary ?? "",
      experience: studentFullData?.experience ?? "",
      ...values,
    };
    onSubmit(content);
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md" p="md">
        <DocumentPhotoField
          applicantId={applicantId}
          name={studentFullData?.fullName}
        />

        <Text size="sm" c="dimmed">
          A CV will be generated from{" "}
          {studentFullData?.fullName ?? "the student"}&apos;s profile data. Fill
          in any additional details below.
        </Text>

        <Text fw={600} size="sm">
          Personal Details
        </Text>
        <TextInput
          label="Nationality"
          {...form.getInputProps("nationality")}
          {...clip("nationality", "Nationality")}
          disabled={isLoading}
        />
        <TextInput
          label="Language Known"
          {...form.getInputProps("languages_known")}
          {...clip("languages_known", "Languages known")}
          disabled={isLoading}
        />

        <Text fw={600} size="sm">
          Passport Details
        </Text>
        <TextInput
          label="Passport Number"
          {...form.getInputProps("passport_number")}
          {...clip("passport_number", "Passport number")}
          disabled={isLoading}
        />
        <DateInput
          label="Date of Issue"
          valueFormat="YYYY-MM-DD"
          clearable
          {...form.getInputProps("passport_issue_date")}
          disabled={isLoading}
        />
        <DateInput
          label="Date of Expiry"
          valueFormat="YYYY-MM-DD"
          clearable
          {...form.getInputProps("passport_expiry_date")}
          disabled={isLoading}
        />

        <Text fw={600} size="sm">
          IELTS Achievement (optional)
        </Text>
        <DateInput
          label="Exam Date"
          valueFormat="YYYY-MM-DD"
          clearable
          {...form.getInputProps("ielts_date")}
          disabled={isLoading}
        />
        <TextInput
          label="Overall Score"
          placeholder="e.g. 6.0"
          {...form.getInputProps("ielts_overall")}
          disabled={isLoading}
        />
        <TextInput
          label="Listening"
          placeholder="e.g. 6.5"
          {...form.getInputProps("ielts_listening")}
          disabled={isLoading}
        />
        <TextInput
          label="Reading"
          placeholder="e.g. 5.5"
          {...form.getInputProps("ielts_reading")}
          disabled={isLoading}
        />
        <TextInput
          label="Writing"
          placeholder="e.g. 6.0"
          {...form.getInputProps("ielts_writing")}
          disabled={isLoading}
        />
        <TextInput
          label="Speaking"
          placeholder="e.g. 6.0"
          {...form.getInputProps("ielts_speaking")}
          disabled={isLoading}
        />

        <Text fw={600} size="sm">
          Skills
        </Text>
        <Textarea
          label="Skills (one per line)"
          placeholder={"Time Management\nCreativity\nCritical Thinking"}
          autosize
          minRows={3}
          {...form.getInputProps("skills")}
          {...clip("skills", "Skills", { multiline: true })}
          disabled={isLoading}
        />

        <Button type="submit" loading={isLoading} fullWidth>
          Create CV
        </Button>
      </Stack>
    </form>
  );
}
