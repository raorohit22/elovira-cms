/**
 * @file ReceptionistMessagesView.tsx
 * @description Receptionist messaging view wired to PostgreSQL workspace messaging.
 *
 * @module features/receptionist-portal/messages/components/ReceptionistMessagesView
 */

import React from "react";
import { PortalMessagesView } from "@/components/common/PortalMessagesView";

export const ReceptionistMessagesView: React.FC = () => (
  <PortalMessagesView portalScope="receptionist" searchPlaceholder="Search doctors & clinic staff..." />
);
