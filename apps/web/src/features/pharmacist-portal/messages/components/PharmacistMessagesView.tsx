/**
 * @file PharmacistMessagesView.tsx
 * @description Pharmacist messaging view wired to PostgreSQL workspace messaging.
 *
 * @module features/pharmacist-portal/messages/components/PharmacistMessagesView
 */

import React from "react";
import { PortalMessagesView } from "@/components/common/PortalMessagesView";

export const PharmacistMessagesView: React.FC = () => (
  <PortalMessagesView portalScope="pharmacist" searchPlaceholder="Search doctors & ward nurses..." />
);
