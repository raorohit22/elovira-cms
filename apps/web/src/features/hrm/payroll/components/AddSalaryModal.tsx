/**
 * @file AddSalaryModal.tsx
 * @description Centered Modal dialog for adding employee salary and compensation.
 * Replaces #add_payroll in payroll.html.
 *
 * Implements:
 * - Staff selection dropdown with role previews
 * - Net salary input with automatic calculations
 * - Earnings itemization (Basic, DA, HRA, Conveyance, Medical, Others)
 * - Deductions itemization (TDS, ESI, PF, Prof Tax, Labour Welfare, Others)
 *
 * @module features/hrm/payroll/components/AddSalaryModal
 */

import React, { useMemo, useState } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useClinicStaffList } from "@/lib/hooks/use-hrm";
import { resolveRoleTokensToNames } from "@/lib/role-display";
import type { PayrollFormData } from "../types/payroll";

export interface AddSalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: PayrollFormData) => void;
}

export const AddSalaryModal: React.FC<AddSalaryModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const { data: staffRows = [] } = useClinicStaffList();
  const staffOptions = useMemo(
    () =>
      staffRows.map((s) => ({
        id: s.id,
        name: `${s.first_name} ${s.last_name}`.trim() || s.employee_number,
        role: resolveRoleTokensToNames([s.role_name || s.designation])[0] || s.designation || "Staff",
      })),
    [staffRows],
  );

  const [employeeName, setEmployeeName] = useState("");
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

  const resolvedEmployeeName = employeeName || staffOptions[0]?.name || "";

  const totalEarnings =
    basicSalary + da + hra + conveyance + medicalAllowance + otherEarnings;
  const totalDeductions =
    tds + esi + pf + profTax + labourWelfare + otherDeductions;
  const netSalary = Math.max(0, totalEarnings - totalDeductions);

  const resetForm = () => {
    setEmployeeName("");
    setBasicSalary(1200);
    setDa(480);
    setHra(180);
    setConveyance(60);
    setMedicalAllowance(50);
    setOtherEarnings(30);
    setTds(240);
    setEsi(110);
    setPf(90);
    setProfTax(40);
    setLabourWelfare(20);
    setOtherDeductions(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedEmployeeName.trim()) return;

    onAdd({
      employeeName: resolvedEmployeeName,
      netSalary,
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

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Add Employee Salary"
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Staff & Net Salary Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Select Staff <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedEmployeeName} onValueChange={setEmployeeName}>
              <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
                <SelectValue placeholder="Select Staff" />
              </SelectTrigger>
              <SelectContent>
                {staffOptions.map((staff) => (
                  <SelectItem key={staff.id} value={staff.name} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                        {staff.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span>{staff.name}</span>
                      <span className="text-slate-400 text-[11px]">({staff.role})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Calculated Net Salary ($)
            </Label>
            <Input
              type="text"
              readOnly
              value={`$${netSalary.toLocaleString()}`}
              className="h-9 text-xs font-bold text-primary bg-slate-50 dark:bg-slate-800/50"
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add Employee Salary
          </Button>
        </div>
      </form>
    </Modal>
  );
};
