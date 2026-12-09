/**
 * @file NurseMessagesView.tsx
 * @description Nurse communication & staff messaging view wired to PostgreSQL workspace messaging.
 *
 * @module features/nurse-portal/messages/components/NurseMessagesView
 */

import React from "react";
import { PortalMessagesView } from "@/components/common/PortalMessagesView";

export const NurseMessagesView: React.FC = () => (
  <PortalMessagesView portalScope="nurse" searchPlaceholder="Search chats..." />
);
