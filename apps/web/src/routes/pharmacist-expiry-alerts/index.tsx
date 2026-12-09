/**
 * @file index.tsx
 * @description Pharmacist expiry alerts route matching pharmacist-expiry-alerts.html.
 *
 * @module routes/pharmacist-expiry-alerts/index
 */

import { Link } from "react-router";
import { Package } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { PharmacistExpiryAlerts } from "@/features/pharmacist-portal/inventory/components/PharmacistExpiryAlerts";

export default function PharmacistExpiryAlertsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiry Alerts"
        actions={
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
          >
            <Link to="/pharmacist-stock-management">
              <Package className="w-3.5 h-3.5 mr-1" />
              Manage Stock
            </Link>
          </Button>
        }
      />
      <PharmacistExpiryAlerts />
    </div>
  );
}
