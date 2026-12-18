/**
 * @file EditSalaryModal.tsx
 * @description Centered Modal dialog for modifying existing employee salary and compensation.
 * Replaces #edit_payroll in payroll.html.
 *
 * Implements:
 * - Pre-filled staff details
 * - Dynamic earnings and deductions adjustments
 * - Real-time net salary calculation
 *
 * @module features/hrm/payroll/components/EditSalaryModal
 */

import React, { useState } from "react";
import { Modal, Button, Input, Label } from "@elovira/ui";
import type { PayrollRecord } from "../types/payroll";

export interface EditSalaryModalProps {
  isOpen: boolean;
  payroll: PayrollRecord | null;
  onClose: () => void;
  onSave: (updated: PayrollRecord) => void;
}

export const EditSalaryModal: React.FC<EditSalaryModalProps> = ({
  isOpen,
  payroll,
  onClose,
  onSave,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Edit Employee Salary"
    className="sm:max-w-2xl"
    bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
  >
    {isOpen ? (
      <EditSalaryForm
        key={payroll?.id ?? "empty"}
        payroll={payroll}
        onClose={onClose}
        onSave={onSave}
      />
    ) : null}
  </Modal>
);

const EditSalaryForm: React.FC<Omit<EditSalaryModalProps, "isOpen">> = ({
  payroll,
  onClose,
  onSave,
}) => {
  const [basicSalary, setBasicSalary] = useState(payroll?.earnings.basicSalary ?? 1200);
  const [da, setDa] = useState(payroll?.earnings.da ?? 480);
  const [hra, setHra] = useState(payroll?.earnings.hra ?? 180);
  const [conveyance, setConveyance] = useState(payroll?.earnings.conveyance ?? 60);
  const [medicalAllowance, setMedicalAllowance] = useState(payroll?.earnings.medicalAllowance ?? 50);
  const [otherEarnings, setOtherEarnings] = useState(payroll?.earnings.others ?? 30);

  const [tds, setTds] = useState(payroll?.deductions.tds ?? 240);
  const [esi, setEsi] = useState(payroll?.deductions.esi ?? 110);
  const [pf, setPf] = useState(payroll?.deductions.pf ?? 90);
  const [profTax, setProfTax] = useState(payroll?.deductions.profTax ?? 40);
  const [labourWelfare, setLabourWelfare] = useState(payroll?.deductions.labourWelfare ?? 20);
  const [otherDeductions, setOtherDeductions] = useState(payroll?.deductions.others ?? 0);

  const totalEarnings =
    basicSalary + da + hra + conveyance + medicalAllowance + otherEarnings;
  const totalDeductions =
    tds + esi + pf + profTax + labourWelfare + otherDeductions;
  const netSalary = Math.max(0, totalEarnings - totalDeductions);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payroll) return;

    onSave({
      ...payroll,
      salary: netSalary,
      earnings: {
        basicSalary,
        da,
        hra,
        conveyance,
        medicalAllowance,
        others: otherEarnings,
      },
      deductions: {
        tds,
        esi,
        pf,
        profTax,
        labourWelfare,
        others: otherDeductions,
      },
    });

    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Employee Summary & Net Salary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Employee
            </Label>
            <div className="flex items-center gap-2 p-2 rounded-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
              <img
                src={payroll?.employeeAvatar}
                alt={payroll?.employeeName}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {payroll?.employeeName}
              </span>
              <span className="text-[11px] text-slate-400">({payroll?.role})</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Net Monthly Salary ($)
            </Label>
            <Input
              type="text"
              readOnly
              value={`$${netSalary.toLocaleString()}`}
              className="h-10 text-xs font-bold text-primary bg-slate-50 dark:bg-slate-800/50"
            />
          </div>
        </div>

        {/* Earnings & Deductions Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Earnings */}
          <div className="space-y-3 p-3 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <h6 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Earnings ($)
            </h6>
            <div className="space-y-2">
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Basic Salary *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={basicSalary}
                  onChange={(e) => setBasicSalary(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  DA (40%) *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={da}
                  onChange={(e) => setDa(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  HRA (15%) *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={hra}
                  onChange={(e) => setHra(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Conveyance *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={conveyance}
                  onChange={(e) => setConveyance(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Medical Allowance *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={medicalAllowance}
                  onChange={(e) => setMedicalAllowance(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Others *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={otherEarnings}
                  onChange={(e) => setOtherEarnings(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="space-y-3 p-3 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <h6 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Deductions ($)
            </h6>
            <div className="space-y-2">
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  TDS *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={tds}
                  onChange={(e) => setTds(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  ESI
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={esi}
                  onChange={(e) => setEsi(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  PF *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={pf}
                  onChange={(e) => setPf(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Prof Tax *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={profTax}
                  onChange={(e) => setProfTax(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Labour Welfare *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={labourWelfare}
                  onChange={(e) => setLabourWelfare(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
              <div>
                <Label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Others *
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={otherDeductions}
                  onChange={(e) => setOtherDeductions(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
  );
};
