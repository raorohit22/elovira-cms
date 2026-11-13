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

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
}) => {
  const [basicSalary, setBasicSalary] = useState(1200);
  const [da, setDa] = useState(480);
  const [hra, setHra] = useState(180);
  const [conveyance, setConveyance] = useState(60);
  const [medicalAllowance, setMedicalAllowance] = useState(50);
  const [otherEarnings, setOtherEarnings] = useState(30);

  const [tds, setTds] = useState(240);
  const [esi, setEsi] = useState(110);
  const [pf, setPf] = useState(90);
  const [profTax, setProfTax] = useState(40);
  const [labourWelfare, setLabourWelfare] = useState(20);
  const [otherDeductions, setOtherDeductions] = useState(0);

  useEffect(() => {
    if (payroll) {
      setBasicSalary(payroll.earnings.basicSalary);
      setDa(payroll.earnings.da);
      setHra(payroll.earnings.hra);
      setConveyance(payroll.earnings.conveyance);
      setMedicalAllowance(payroll.earnings.medicalAllowance);
      setOtherEarnings(payroll.earnings.others);

      setTds(payroll.deductions.tds);
      setEsi(payroll.deductions.esi);
      setPf(payroll.deductions.pf);
      setProfTax(payroll.deductions.profTax);
      setLabourWelfare(payroll.deductions.labourWelfare);
      setOtherDeductions(payroll.deductions.others);
    }
  }, [payroll]);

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Employee Salary"
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Employee Summary & Net Salary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Employee
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Net Monthly Salary ($)
            </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Basic Salary *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  DA (40%) *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  HRA (15%) *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Conveyance *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Medical Allowance *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Others *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  TDS *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  ESI
                </label>
                <Input
                  type="number"
                  min="0"
                  value={esi}
                  onChange={(e) => setEsi(Number(e.target.value) || 0)}
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  PF *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Prof Tax *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Labour Welfare *
                </label>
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
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Others *
                </label>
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
    </Modal>
  );
};
