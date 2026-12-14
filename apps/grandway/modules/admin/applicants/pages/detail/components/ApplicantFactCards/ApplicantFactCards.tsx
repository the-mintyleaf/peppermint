"use client";

import Link from "next/link";
import {
  Anchor,
  Badge,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
} from "@peppermint/ui";
import { ArrowsLeftRightIcon } from "@phosphor-icons/react/dist/csr/ArrowsLeftRight";

import {
  ProfileField,
  ProfileSection,
  ProfileSectionCard,
} from "@/components/profile";

import {
  CREATION_SOURCE_LABELS,
  userBriefLabel,
} from "../../../../applicants.labels";
import type {
  ApplicantFactCardProps,
  ApplicantPersonalCardProps,
  ContactNumbersProps,
} from "./ApplicantFactCards.types";
import {
  expiryTone,
  formatAddress,
  formatBirthDate,
  formatFactDate,
} from "./ApplicantFactCards.utils";

const FIELD_GRID = {
  cols: { base: 1, xs: 2 },
  spacing: "sm",
  verticalSpacing: "sm",
} as const;

/** The applicant's numbers, primary first, each with its own label. */
function ContactNumbers({ numbers }: ContactNumbersProps) {
  return (
    <Stack gap={4}>
      {numbers.map((c) => (
        <Group key={c.id ?? c.number} gap={6} wrap="wrap">
          <Anchor
            href={`tel:${c.number.replace(/\s+/g, "")}`}
            size="sm"
            fw={500}
            c="var(--mantine-color-text)"
          >
            {c.number}
          </Anchor>
          <Text size="xs" c="dimmed" tt="capitalize">
            {c.label}
          </Text>
          {c.is_primary ? (
            <Badge size="xs" variant="light" color="blue">
              Primary
            </Badge>
          ) : null}
        </Group>
      ))}
    </Stack>
  );
}

/** Who they are. An Admin also changes the portrait here, uploaded on pick. */
export function ApplicantPersonalCard({
  applicant,
  photoControl,
}: ApplicantPersonalCardProps) {
  return (
    <ProfileSectionCard title="Personal details">
      <SimpleGrid {...FIELD_GRID}>
        <ProfileField
          label="Date of birth"
          value={formatBirthDate(applicant.date_of_birth)}
        />
        <ProfileField label="Gender" value={applicant.gender || null} />
        <ProfileField label="Nationality" value={applicant.nationality} />
      </SimpleGrid>
      {photoControl ? (
        <>
          <Divider />
          <ProfileSection title="Photo">{photoControl}</ProfileSection>
        </>
      ) : null}
    </ProfileSectionCard>
  );
}

/** How to reach them and where they live. */
export function ApplicantContactCard({ applicant }: ApplicantFactCardProps) {
  const permanent = applicant.addresses.find(
    (a) => a.address_type === "permanent",
  );
  const current = applicant.addresses.find((a) => a.address_type === "current");

  return (
    <ProfileSectionCard title="Contact">
      <Stack gap="sm">
        <ProfileField
          label="Phone"
          value={
            applicant.contact_numbers.length === 0 ? null : (
              <ContactNumbers numbers={applicant.contact_numbers} />
            )
          }
        />
        <ProfileField
          label="Email"
          value={
            applicant.email ? (
              <Anchor
                href={`mailto:${applicant.email}`}
                size="sm"
                fw={500}
                c="var(--mantine-color-text)"
                style={{ overflowWrap: "anywhere" }}
              >
                {applicant.email}
              </Anchor>
            ) : null
          }
        />
        <ProfileField
          label="Permanent address"
          value={formatAddress(permanent)}
        />
        <ProfileField label="Current address" value={formatAddress(current)} />
      </Stack>
    </ProfileSectionCard>
  );
}

/**
 * The papers that identify them: the passport (its expiry is the fact people
 * come here for) and the numbers the ward-office (WODA) letters print. The
 * numbers are free text, not format-checked by the backend, so they show
 * exactly as entered.
 */
export function ApplicantIdentityCard({ applicant }: ApplicantFactCardProps) {
  const passport = applicant.passport;
  const expiry = passport?.expiry_date
    ? expiryTone(passport.expiry_date)
    : null;

  return (
    <ProfileSectionCard title="Identity documents">
      <ProfileSection title="Passport">
        {passport ? (
          <SimpleGrid {...FIELD_GRID}>
            <ProfileField
              label="Passport number"
              value={passport.passport_number}
            />
            <ProfileField
              label="Expiry"
              value={
                passport.expiry_date ? (
                  <Group gap={6} wrap="wrap">
                    <Text size="sm" fw={500}>
                      {formatFactDate(passport.expiry_date)}
                    </Text>
                    {expiry ? (
                      <Badge size="xs" variant="light" color={expiry.color}>
                        {expiry.label}
                      </Badge>
                    ) : null}
                  </Group>
                ) : null
              }
            />
            <ProfileField
              label="Issued"
              value={formatFactDate(passport.issued_date)}
            />
            <ProfileField
              label="Issuing country"
              value={passport.issuing_country ?? null}
            />
            <ProfileField
              label="Place of issue"
              value={passport.place_of_issue ?? null}
            />
          </SimpleGrid>
        ) : (
          <Text size="xs" c="dimmed">
            No passport on file.
          </Text>
        )}
      </ProfileSection>

      <Divider />

      <ProfileSection title="Citizenship & national ID">
        <SimpleGrid {...FIELD_GRID}>
          <ProfileField
            label="Citizenship no."
            value={applicant.citizenship_no || null}
          />
          <ProfileField
            label="Issued in"
            value={applicant.citizenship_issue_district || null}
          />
          <ProfileField
            label="National ID no."
            value={applicant.national_id_no || null}
          />
        </SimpleGrid>
      </ProfileSection>
    </ProfileSectionCard>
  );
}

/** How the record came to exist and who has touched it. */
export function ApplicantRecordCard({ applicant }: ApplicantFactCardProps) {
  return (
    <ProfileSectionCard title="Record">
      <SimpleGrid {...FIELD_GRID}>
        <ProfileField
          label="Added"
          value={formatFactDate(applicant.created_at)}
        />
        <ProfileField
          label="Added by"
          value={
            applicant.created_by ? userBriefLabel(applicant.created_by) : null
          }
        />
        <ProfileField
          label="Last updated"
          value={formatFactDate(applicant.updated_at)}
        />
        {/* One provenance field, not two: `creation_source` and
            `originating_lead_id` answer the same question, and the lead link
            is the useful half, so the source becomes the link when there is a
            lead behind it and stays a plain fact when there isn't. */}
        <ProfileField
          label="Source"
          value={
            applicant.originating_lead_id ? (
              <Anchor
                size="sm"
                fw={500}
                component={Link}
                href={`/admin/lead-management?lead=${applicant.originating_lead_id}`}
              >
                <Group gap={4} wrap="nowrap">
                  <ArrowsLeftRightIcon size={14} aria-hidden />
                  {CREATION_SOURCE_LABELS.lead_conversion}
                </Group>
              </Anchor>
            ) : (
              CREATION_SOURCE_LABELS[applicant.creation_source]
            )
          }
        />
      </SimpleGrid>
    </ProfileSectionCard>
  );
}
