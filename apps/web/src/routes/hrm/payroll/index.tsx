/**
 * @file index.tsx
 * @description HRM - Payroll directory route component matching payroll.html and payroll-2.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ Add Employee Salary" action button
 * - TanStack DataTable view with multi-select checkboxes, search, sorting, and row action menus
 * - AddSalaryModal dialog (replaces #add_payroll)
 * - EditSalaryModal dialog (replaces #edit_payroll)
 * - PayslipModal dialog (replaces payroll-2.html)
 * - DeleteConfirmModal dialog (replaces #delete_payroll)
 *
 * @module routes/hrm/payroll/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { PayrollTableView } from "@/features/hrm/payroll/components/PayrollTableView";
import { AddSalaryModal } from "@/features/hrm/payroll/components/AddSalaryModal";
import { EditSalaryModal } from "@/features/hrm/payroll/components/EditSalaryModal";
import { PayslipModal } from "@/features/hrm/payroll/components/PayslipModal";
import {
  INITIAL_PAYROLL,
  MOCK_STAFF_LIST,
} from "@/features/hrm/payroll/data/mock-payroll";
import type {
  PayrollRecord,
  PayrollFormData,
} from "@/features/hrm/payroll/types/payroll";

export const Route = createFileRoute("/hrm/payroll/")({
  component: PayrollPage,
});

function adaptApiPayroll(p: any): PayrollRecord {
  const base = Number(p.base_salary || 5000);
  const net = Number(p.net_pay || base * 0.85);
  return {
    id: p.id,
    employeeId: p.employee_number || "EMP-001",
    employeeName: `${p.first_name} ${p.last_name}`,
    employeeAvatar: "",
    email: `${p.first_name?.toLowerCase()}.${p.last_name?.toLowerCase()}@elovira.dev`,
    joiningDate: "15 Jan 2024",
    role: p.designation || "Medical Specialist",
    salary: net,
    earnings: {
      basicSalary: base * 0.5,
      da: base * 0.2,
      hra: base * 0.15,
      conveyance: 500,
      medicalAllowance: 500,
      others: 200,
    },
    deductions: {
      tds: base * 0.1,
      esi: 150,
      pf: 300,
      profTax: 200,
      labourWelfare: 50,
      others: 0,
    },
  };
}

function PayrollPage() {
  const { data: apiPayroll } = useQuery<any[]>({
    queryKey: ["clinic-payroll"],
    queryFn: () => apiClient.get<any[]>("/clinic/hrm/payroll"),
  });

  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>(INITIAL_PAYROLL);

  useEffect(() => {
    if (apiPayroll && apiPayroll.length > 0) {
      setPayrollRecords(apiPayroll.map(adaptApiPayroll));
    }
  }, [apiPayroll]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);

  // Handle Add Salary
  const handleAddSalary = (data: PayrollFormData) => {
    const matchedStaff = MOCK_STAFF_LIST.find((s) => s.name === data.employeeName);
    const newRecord: PayrollRecord = {
      id: `pay-${Date.now()}`,
      employeeId: matchedStaff?.id || `emp-${Date.now()}`,
      employeeName: data.employeeName,
      employeeAvatar: matchedStaff?.avatar || MOCK_STAFF_LIST[0].avatar,
      email: matchedStaff?.email || "staff@trustcare.com",
      joiningDate: "15 Oct 2026",
      role: matchedStaff?.role || "Staff",
      salary: data.netSalary,
      earnings: data.earnings,
      deductions: data.deductions,
    };

    setPayrollRecords((prev) => [newRecord, ...prev]);
  };

  // Handle Edit Salary
  const handleSaveSalary = (updated: PayrollRecord) => {
    setPayrollRecords((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  // Handle Delete Salary
  const handleDeleteSalary = () => {
    if (!selectedRecord) return;
    setPayrollRecords((prev) => prev.filter((p) => p.id !== selectedRecord.id));
    setIsDeleteOpen(false);
    setSelectedRecord(null);
  };

  const handleTriggerEdit = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsDeleteOpen(true);
  };

  const handleTriggerGenerateSlip = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsPayslipOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Payroll" },
        ]}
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

      {/* TanStack Data Table */}
      <PayrollTableView
        payrollRecords={payrollRecords}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
        onGenerateSlip={handleTriggerGenerateSlip}
      />

      {/* Add Salary Modal */}
      <AddSalaryModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddSalary}
      />

      {/* Edit Salary Modal */}
      <EditSalaryModal
        isOpen={isEditOpen}
        payroll={selectedRecord}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedRecord(null);
        }}
        onSave={handleSaveSalary}
      />

      {/* Payslip Modal (payroll-2.html) */}
      <PayslipModal
        isOpen={isPayslipOpen}
        payroll={selectedRecord}
        onClose={() => {
          setIsPayslipOpen(false);
          setSelectedRecord(null);
        }}
      />

      {/* Delete Salary Confirmation Modal */}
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
