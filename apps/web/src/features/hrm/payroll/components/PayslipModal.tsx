/**
 * @file PayslipModal.tsx
 * @description Dialog modal for viewing and printing employee payslips matching payroll-2.html.
 *
 * Implements:
 * - Institutional header with Trustcare Clinic branding
 * - Employee profile, designation, joining date, and pay period
 * - Itemized earnings and deductions side-by-side grid
 * - Net salary calculation display
 * - Print and Send Payslip action buttons
 *
 * @module features/hrm/payroll/components/PayslipModal
 */

import React, { useState } from "react";
import { Printer, Send } from "lucide-react";
import { Modal, Button, Badge } from "@elovira/ui";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import { useDocumentBranding } from "@/features/documents/hooks/use-documents";
import type { PayrollRecord } from "../types/payroll";

export interface PayslipModalProps {
  isOpen: boolean;
  payroll: PayrollRecord | null;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({
  isOpen,
  payroll,
  onClose,
}) => {
  const { data: branding } = useDocumentBranding();
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  if (!payroll) return null;

  const totalEarnings =
    payroll.earnings.basicSalary +
    payroll.earnings.da +
    payroll.earnings.hra +
    payroll.earnings.conveyance +
    payroll.earnings.medicalAllowance +
    payroll.earnings.others;

  const totalDeductions =
    payroll.deductions.tds +
    payroll.deductions.esi +
    payroll.deductions.pf +
    payroll.deductions.profTax +
    payroll.deductions.labourWelfare +
    payroll.deductions.others;

  const netSalary = payroll.salary || totalEarnings - totalDeductions;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[88vh] overflow-y-auto"
    >
      <div className="space-y-6">
        {/* Header Title & Month */}
        <div className="text-center pb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Payslip for the Month of October 2026
          </h3>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2 px-2">
            <span>Salary Month: October 2026</span>
            <div className="flex items-center gap-1.5">
              <span>Status:</span>
              <Badge className="bg-emerald-500 text-white text-[11px] px-2 py-0.5 rounded-sm">
                Paid
              </Badge>
            </div>
          </div>
        </div>

        {/* Clinic & Employee Info */}
        <div className="flex items-start justify-between flex-wrap gap-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              {branding?.clinicName || "Elovira Clinic"}
            </h4>
            <p className="text-slate-500 dark:text-slate-400">
              {branding?.addressLines?.join(", ") || "Primary Clinic Campus"}
            </p>
            {branding?.taxId && (
              <p className="text-slate-500 dark:text-slate-400">
                GST / Tax No: {branding.taxId}
              </p>
            )}
          </div>

          <div className="text-right">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              {payroll.employeeName}
            </h4>
            <p className="text-slate-500 dark:text-slate-400">
              Role: <span className="font-semibold text-slate-800 dark:text-slate-200">{payroll.role}</span>
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              ID: <span className="font-semibold text-slate-800 dark:text-slate-200">{payroll.employeeId}</span>
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Joining Date: <span className="font-semibold text-slate-800 dark:text-slate-200">{payroll.joiningDate}</span>
            </p>
          </div>
        </div>

        {/* Earnings & Deductions Breakdown Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Earnings Card */}
          <div className="rounded-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-3 py-2 border-b border-slate-200 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                Earnings ($)
              </h5>
            </div>
            <div className="p-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Basic Salary</span>
                <span className="font-medium">${payroll.earnings.basicSalary}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">DA (40%)</span>
                <span className="font-medium">${payroll.earnings.da}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">HRA (15%)</span>
                <span className="font-medium">${payroll.earnings.hra}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Conveyance</span>
                <span className="font-medium">${payroll.earnings.conveyance}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Medical Allowance</span>
                <span className="font-medium">${payroll.earnings.medicalAllowance}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Others</span>
                <span className="font-medium">${payroll.earnings.others}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-bold text-slate-900 dark:text-white">
                <span>Total Earnings</span>
                <span>${totalEarnings}</span>
              </div>
            </div>
          </div>

          {/* Deductions Card */}
          <div className="rounded-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-3 py-2 border-b border-slate-200 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                Deductions ($)
              </h5>
            </div>
            <div className="p-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">TDS</span>
                <span className="font-medium">${payroll.deductions.tds}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">ESI</span>
                <span className="font-medium">${payroll.deductions.esi}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">PF</span>
                <span className="font-medium">${payroll.deductions.pf}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Prof Tax</span>
                <span className="font-medium">${payroll.deductions.profTax}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Labour Welfare</span>
                <span className="font-medium">${payroll.deductions.labourWelfare}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Others</span>
                <span className="font-medium">${payroll.deductions.others}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-bold text-slate-900 dark:text-white">
                <span>Total Deductions</span>
                <span>${totalDeductions}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Net Salary Summary */}
        <div className="p-4 rounded-sm bg-primary/5 dark:bg-primary/10 border border-primary/20 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              Net Payable Salary
            </p>
            <p className="text-xs text-slate-500">
              Direct transfer to registered employee bank account
            </p>
          </div>
          <span className="text-2xl font-bold text-primary">
            ${netSalary.toLocaleString()}
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Close
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPrintOpen(true)}
              className="text-xs rounded-sm gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Preview
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onClose}
              className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm gap-1.5 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              Send Payslip
            </Button>
          </div>
        </div>
      </div>
      {isPrintOpen && (
        <PrintPreviewDialog
          isOpen={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          title={`Payslip — ${payroll.employeeName}`}
          renderRequest={{
            documentType: "staff_directory_report",
            templateCode: "GENERIC_REPORT_TABLE",
            entityId: payroll.id,
            paperConfig: { presetCode: "A4", orientation: "portrait" },
            context: {
              document: { title: `Salary Payslip — ${payroll.employeeName}`, date: new Date().toISOString(), rowCount: 3 },
              headers: ["Component", "Details", "Amount"],
              rows: [
                ["Employee", `${payroll.employeeName} (${payroll.role})`, String(netSalary)],
                ["Gross Earnings", "Base + Allowances", String(totalEarnings)],
                ["Deductions", "TDS + PF + Prof Tax", String(totalDeductions)],
              ],
            },
          }}
        />
      )}
    </Modal>
  );
};
