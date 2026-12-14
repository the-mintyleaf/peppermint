"use client";

import { Badge, Group, Stack, Text } from "@peppermint/ui";

import {
  ProfileList,
  ProfileListRow,
  ProfileSectionCard,
} from "@/components/profile";

import { familyRelationshipLabel } from "../../../../applicants.labels";
import type {
  ApplicantPeopleCardProps,
  PersonRowProps,
} from "./ApplicantPeopleCards.types";

/**
 * One row per named person, the same shape for family members and emergency
 * contacts. Rows, not a card each: the whole record is a name, a relationship
 * and a couple of contact facts.
 */
function PersonRow({ name, relationship, facts }: PersonRowProps) {
  return (
    <ProfileListRow>
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md">
        <Stack gap={2} style={{ minWidth: 0 }}>
          <Text size="sm" fw={600}>
            {name}
          </Text>
          <Text size="xs" c="dimmed" style={{ overflowWrap: "anywhere" }}>
            {facts.length > 0 ? facts.join(" · ") : "No contact details"}
          </Text>
        </Stack>
        <Badge
          size="xs"
          variant="light"
          tt="capitalize"
          style={{ flex: "none" }}
        >
          {relationship}
        </Badge>
      </Group>
    </ProfileListRow>
  );
}

/** Next of kin, as the forms and the ward-office letters name them. */
export function ApplicantFamilyCard({ applicant }: ApplicantPeopleCardProps) {
  const members = applicant.family_members;
  return (
    <ProfileSectionCard
      title="Family members"
      count={members.length || undefined}
    >
      {members.length === 0 ? (
        <Text size="xs" c="dimmed">
          No family members on file.
        </Text>
      ) : (
        <ProfileList>
          {members.map((member) => (
            <PersonRow
              key={member.id ?? `${member.relationship}:${member.full_name}`}
              name={member.full_name || "Unnamed"}
              relationship={familyRelationshipLabel(member.relationship)}
              facts={[
                member.occupation,
                member.contact_number,
                member.citizenship_no
                  ? `Citizenship ${member.citizenship_no}`
                  : null,
              ].filter((f): f is string => Boolean(f))}
            />
          ))}
        </ProfileList>
      )}
    </ProfileSectionCard>
  );
}

/** Who to call when the applicant can't be reached. */
export function ApplicantEmergencyContactsCard({
  applicant,
}: ApplicantPeopleCardProps) {
  const contacts = applicant.emergency_contacts;
  return (
    <ProfileSectionCard
      title="Emergency contacts"
      count={contacts.length || undefined}
    >
      {contacts.length === 0 ? (
        <Text size="xs" c="dimmed">
          No emergency contacts on file.
        </Text>
      ) : (
        <ProfileList>
          {contacts.map((contact) => (
            <PersonRow
              key={contact.id ?? `${contact.relationship}:${contact.full_name}`}
              name={contact.full_name || "Unnamed"}
              relationship={contact.relationship}
              facts={[
                contact.contact_number,
                contact.email,
                contact.address,
              ].filter((f): f is string => Boolean(f))}
            />
          ))}
        </ProfileList>
      )}
    </ProfileSectionCard>
  );
}
