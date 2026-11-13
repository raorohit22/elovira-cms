/**
 * @file index.tsx
 * @description Pharmacist stock management route matching pharmacist-stock-management.html.
 *
 * @module routes/pharmacist-stock-management/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PharmacistStockManagement } from "@/features/pharmacist-portal/inventory/components/PharmacistStockManagement";
import { toast } from "sonner";

export const Route = createFileRoute("/pharmacist-stock-management/")({
  component: PharmacistStockManagementPage,
});

function PharmacistStockManagementPage() {
  const handleExport = (format: string) => {
    toast.success(`Exporting stock inventory sheet as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Management"
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
              >
                <Download className="w-3.5 h-3.5 mr-1" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 rounded-xs">
              <DropdownMenuItem
                onClick={() => handleExport("PDF")}
                className="text-xs cursor-pointer"
              >
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("Excel")}
                className="text-xs cursor-pointer"
              >
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <PharmacistStockManagement />
    </div>
  );
}
