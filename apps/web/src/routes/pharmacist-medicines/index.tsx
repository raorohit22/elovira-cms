/**
 * @file index.tsx
 * @description Pharmacist medicines route matching pharmacist-medicines.html.
 *
 * @module routes/pharmacist-medicines/index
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
import { PharmacistMedicinesList } from "@/features/pharmacist-portal/medicines/components/PharmacistMedicinesList";
import { toast } from "sonner";

export const Route = createFileRoute("/pharmacist-medicines/")({
  component: PharmacistMedicinesPage,
});

function PharmacistMedicinesPage() {
  const handleExport = (format: string) => {
    toast.success(`Exporting medicines catalog as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicines"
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
      <PharmacistMedicinesList />
    </div>
  );
}
