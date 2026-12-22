/**
 * @file index.tsx
 * @description HRM - Payroll directory route wired cleanly to `/clinic/hrm/payroll`.
 * @module routes/hrm/payroll/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PayrollTableView } from "@/features/hrm/payroll/components/PayrollTableView";
import { AddSalaryModal } from "@/features/hrm/payroll/components/AddSalaryModal";
import { EditSalaryModal } from "@/features/hrm/payroll/components/EditSalaryModal";
import { PayslipModal } from "@/features/hrm/payroll/components/PayslipModal";
import type { PayrollFormData, PayrollRecord } from "@/features/hrm/payroll/types/payroll";
import {
  useClinicPayroll,
  useClinicStaffList,
  usePayrollMutations,
  type ApiPayrollRow,
  type ApiStaffRow,
} from "@/lib/hooks/use-hrm";
import { resolveRoleTokensToNames } from "@/lib/role-display";

function adaptApiPayroll(p: ApiPayrollRow, staffMap: Map<string, ApiStaffRow>): PayrollRecord {
  const emp = staffMap.get(p.employee_id);
  const base = Number(p.base_salary || 0);
  const gross = Number(p.gross_pay || base);
  const totalDed = Number(p.total_deductions || 0);
  const net = Number(p.net_pay || Math.max(0, gross - totalDed));
  const resolvedRole =
    resolveRoleTokensToNames([emp?.role_name || p.designation])[0] || p.designation || "Staff";

  return {
    id: p.id,
    employeeId: p.employee_number || emp?.employee_number || p.employee_id,
    employeeName: `${p.first_name} ${p.last_name}`.trim(),
    employeeAvatar: emp?.avatar_url || "",
    email: emp?.email || "—",
    joiningDate: emp?.joining_date ? format(new Date(emp.joining_date), "dd MMM yyyy") : "—",
    role: resolvedRole,
    salary: net,
    earnings: {
      basicSalary: base,
      da: Math.round(Math.max(0, gross - base) * 0.5),
      hra: Math.round(Math.max(0, gross - base) * 0.35),
      conveyance: Math.round(Math.max(0, gross - base) * 0.15),
      medicalAllowance: 0,
      others: 0,
    },
    deductions: {
      tds: Math.round(totalDed * 0.6),
      esi: Math.round(totalDed * 0.15),
      pf: Math.round(totalDed * 0.25),
      profTax: 0,
      labourWelfare: 0,
      others: 0,
    },
  };
}

function PayrollPage() {
  const { data: apiPayroll = [] } = useClinicPayroll();
  const { data: staffRows = [] } = useClinicStaffList();
  const { createPayroll, deletePayroll } = usePayrollMutations();

  const staffMap = useMemo(() => new Map(staffRows.map((s) => [s.id, s])), [staffRows]);
  const payrollRecords = useMemo(
    () => apiPayroll.map((row) => adaptApiPayroll(row, staffMap)),
    [apiPayroll, staffMap],
  );

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);

  const handleAddSalary = async (data: PayrollFormData) => {
    const matched = staffRows.find(
      (s) => `${s.first_name} ${s.last_name}`.trim().toLowerCase() === data.employeeName.trim().toLowerCase(),
    );
    if (!matched?.id) {
      toast.error("Please select a valid clinic staff member");
      return;
    }
    try {
      await createPayroll.mutateAsync({
        employeeId: matched.id,
        baseSalary: data.earnings.basicSalary,
        netPay: data.netSalary,
        status: "PAID",
      });
      toast.success("Salary slip issued");
    } catch {
      toast.error("Failed to create payroll record");
    }
  };

  const handleSaveSalary = async (updated: PayrollRecord) => {
    const matched = staffRows.find(
      (s) => `${s.first_name} ${s.last_name}`.trim().toLowerCase() === updated.employeeName.trim().toLowerCase(),
    );
    if (!matched?.id) {
      toast.error("Staff member not found");
      return;
    }
    try {
      await createPayroll.mutateAsync({
        employeeId: matched.id,
        baseSalary: updated.earnings.basicSalary,
        netPay: updated.salary,
        status: "PAID",
      });
      toast.success("Updated payroll revision recorded");
    } catch {
      toast.error("Failed to save payroll update");
    }
  };

  const handleDeleteSalary = async () => {
    if (!selectedRecord) return;
    try {
      await deletePayroll.mutateAsync(selectedRecord.id);
      toast.success("Payroll record deleted");
      setIsDeleteOpen(false);
      setSelectedRecord(null);
    } catch {
      toast.error("Failed to delete payroll record");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "HRM", path: "#" }, { title: "Payroll" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Employee Salary
          </Button>
        }
      />

      <PayrollTableView
        payrollRecords={payrollRecords}
        onEdit={(record) => {
          setSelectedRecord(record);
          setIsEditOpen(true);
        }}
        onDelete={(record) => {
          setSelectedRecord(record);
          setIsDeleteOpen(true);
        }}
        onGenerateSlip={(record) => {
          setSelectedRecord(record);
          setIsPayslipOpen(true);
        }}
      />

      <AddSalaryModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddSalary} />
      <EditSalaryModal
        isOpen={isEditOpen}
        payroll={selectedRecord}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedRecord(null);
        }}
        onSave={handleSaveSalary}
      />
      <PayslipModal
        isOpen={isPayslipOpen}
        payroll={selectedRecord}
        onClose={() => {
          setIsPayslipOpen(false);
          setSelectedRecord(null);
        }}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Salary Record"
        description={
          selectedRecord
            ? `Are you sure you want to delete the payroll record for "${selectedRecord.employeeName}"?`
            : "Are you sure you want to delete this payroll record?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedRecord(null);
        }}
        onConfirm={handleDeleteSalary}
      />
    </div>
  );
}

export default PayrollPage;
