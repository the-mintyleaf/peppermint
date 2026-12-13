"use client";

import { useState } from "react";
import {
  Badge,
  Stack,
  Text,
  ScrollArea,
  ActionIcon,
  Box,
  Button,
  Group,
  UnstyledButton,
} from "@peppermint/ui";
import { Plus as PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { FileText as FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { ApplicantPhoto } from "@/modules/admin/applicants/photograph";
import { useDocumentEditor } from "../../context";
import { getDocumentTypeConfig } from "../../documentTypeConfig";
import { AddPageMenu } from "../AddPageMenu";
import { getAvailableDocumentTypes } from "../../utils/documentTypeMenu";
import { isLiveDocument } from "../../documents.status";
import type { Document } from "../../documents.types";
import { incomeSyncMark } from "../../utils/wodaIncomeSync";
import styles from "../../pages/editor/DocumentEditor.module.css";

interface PagesSidebarProps {
  onClose: () => void;
}

export function PagesSidebar({ onClose }: PagesSidebarProps) {
  const {
    applicantId,
    studentFullData,
    documents,
    activeDocumentId,
    setActiveDocumentId,
    isCreatingDocument,
    canEdit,
  } = useDocumentEditor();

  const applicantName = studentFullData?.fullName || "This applicant";

  // Standalone documents have no workspace to add pages to. Removing a page is not a delete —
  // the toolbar's Remove archives the active document (with a reason).
  const availableTypes =
    applicantId && canEdit
      ? getAvailableDocumentTypes(applicantId, documents)
      : [];

  // Removed documents are archived, not deleted: they sit below the live pages
  // so they can still be opened and restored.
  const livePages = documents.filter(isLiveDocument);
  const archivedPages = documents.filter((d) => !isLiveDocument(d));
  // Removed documents stay out of the list unless asked for — they are only
  // here so they can be opened and restored.
  const [showArchived, setShowArchived] = useState(false);

  const renderPage = (doc: Document, marker: string, ariaPrefix: string) => {
    const typeConfig = getDocumentTypeConfig(doc.type);
    const isActive = doc.id === activeDocumentId;
    const isArchived = !isLiveDocument(doc);
    const syncMark = incomeSyncMark(documents, doc);

    return (
      <Box
        key={doc.id}
        className={`${styles.pageItem}${isActive ? ` ${styles.pageItemActive}` : ""}`}
        pos="relative"
        opacity={isArchived && !isActive ? 0.6 : 1}
      >
        <UnstyledButton
          w="100%"
          onClick={() => setActiveDocumentId(doc.id)}
          aria-label={`${ariaPrefix}: ${doc.label}${
            syncMark === "out-of-date"
              ? " (out of date with Annual income)"
              : syncMark === "not-synced"
                ? " (not synced with Annual income)"
                : ""
          }`}
          styles={{
            root: {
              display: "block",
              border: "none",
              background: "transparent",
              padding: 0,
            },
          }}
        >
          <Stack gap={4} align="center">
            <Text size="xs" c="dimmed" lh={1}>
              {marker}
            </Text>
            <Box className={styles.pageThumb} w="100%">
              <FileTextIcon
                size={16}
                color="var(--mantine-color-brand-5)"
                aria-hidden
              />
              <Text
                size="xs"
                c="dimmed"
                ta="center"
                lineClamp={1}
                mt={2}
                lh={1.2}
              >
                {typeConfig.label}
              </Text>
            </Box>
            <Text
              size="xs"
              fw={500}
              lineClamp={1}
              lh={1.2}
              ta="center"
              w="100%"
              px={4}
            >
              {doc.label}
            </Text>
            {syncMark ? (
              <Badge
                size="xs"
                variant="light"
                color={syncMark === "out-of-date" ? "red" : "yellow"}
              >
                {syncMark === "out-of-date" ? "Out of date" : "Not synced"}
              </Badge>
            ) : null}
          </Stack>
        </UnstyledButton>
      </Box>
    );
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Text fw={600} size="xs">
          Pages
        </Text>
        <Group gap={2}>
          {applicantId && canEdit ? (
            <AddPageMenu>
              <ActionIcon
                className={styles.iconBtn}
                variant="subtle"
                size="xs"
                aria-label="Add new page"
                disabled={availableTypes.length === 0 || isCreatingDocument}
                loading={isCreatingDocument}
              >
                <PlusIcon size={12} />
              </ActionIcon>
            </AddPageMenu>
          ) : null}
          <ActionIcon
            className={styles.iconBtn}
            variant="subtle"
            size="xs"
            onClick={onClose}
            aria-label="Close pages panel"
          >
            <XIcon size={12} />
          </ActionIcon>
        </Group>
      </div>

      {/* Who these pages are for. Standalone documents have no applicant, so
       * the strip is absent rather than empty — the editor is then genuinely
       * not about a person. */}
      {applicantId ? (
        <Group gap={8} px={8} py={6} wrap="nowrap">
          <ApplicantPhoto
            applicantId={applicantId}
            name={applicantName}
            size={24}
          />
          <Text size="xs" fw={500} lineClamp={1} title={applicantName}>
            {applicantName}
          </Text>
        </Group>
      ) : null}

      <ScrollArea className={styles.sidebarBody} p={6} type="auto">
        <Stack gap={12}>
          {livePages.map((doc, index) =>
            renderPage(doc, String(index + 1), `Page ${index + 1}`),
          )}

          {archivedPages.length > 0 ? (
            <Stack gap={12} mt={4}>
              <Button
                variant="subtle"
                color="gray"
                size="compact-xs"
                onClick={() => setShowArchived((open) => !open)}
                aria-expanded={showArchived}
              >
                {showArchived
                  ? "Hide removed"
                  : `Show removed (${archivedPages.length})`}
              </Button>
              {showArchived
                ? archivedPages.map((doc) =>
                    renderPage(doc, "Archived", "Archived page"),
                  )
                : null}
            </Stack>
          ) : null}

          {livePages.length === 0 && (
            <Stack align="center" py="sm" gap={4}>
              <Text size="xs" c="dimmed" ta="center">
                No pages
              </Text>
              {applicantId && canEdit && availableTypes.length > 0 && (
                <AddPageMenu>
                  <ActionIcon
                    variant="light"
                    size="sm"
                    aria-label="Add first page"
                    loading={isCreatingDocument}
                  >
                    <PlusIcon size={14} />
                  </ActionIcon>
                </AddPageMenu>
              )}
            </Stack>
          )}
        </Stack>
      </ScrollArea>
    </aside>
  );
}
