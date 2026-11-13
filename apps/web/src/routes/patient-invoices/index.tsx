/**
 * @file index.tsx
 * @description Patient invoices route matching patient-invoices.html.
 *
 * @module routes/patient-invoices/index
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
import { PatientInvoicesList } from "@/features/patient-portal/invoices/components/PatientInvoicesList";
import { toast } from "sonner";

export const Route = createFileRoute("/patient-invoices/")({
  component: PatientInvoicesPage,
});

function PatientInvoicesPage() {
  const handleExport = (format: string) => {
    toast.success(`Exporting invoices as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              Total Invoices: 582
            </span>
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
          </div>
        }
      />

      <PatientInvoicesList />
    </div>
  );
}
