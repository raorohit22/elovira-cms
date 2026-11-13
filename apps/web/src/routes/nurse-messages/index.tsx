/**
 * @file index.tsx
 * @description Nurse Messages communication route matching nurses-messages.html.
 *
 * @module routes/nurse-messages/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseMessagesView } from "@/features/nurse-portal/messages/components/NurseMessagesView";

export const Route = createFileRoute("/nurse-messages/")({
  component: NurseMessagesPage,
});

function NurseMessagesPage() {
  return <NurseMessagesView />;
}
