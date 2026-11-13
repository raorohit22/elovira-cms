/**
 * @file index.tsx
 * @description Pharmacist stock transfers route matching pharmacist-transfers.html.
 *
 * @module routes/pharmacist-transfers/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistTransfers } from "@/features/pharmacist-portal/inventory/components/PharmacistTransfers";

export const Route = createFileRoute("/pharmacist-transfers/")({
  component: PharmacistTransfersPage,
});

function PharmacistTransfersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Stock Transfers" />
      <PharmacistTransfers />
    </div>
  );
}
