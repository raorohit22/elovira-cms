/**
 * @file index.tsx
 * @description HRM - Staffs directory route component matching data table standard across Preclinic.
 *
 * Implements:
 * - Enterprise PageHeader with single primary action "+ Add Staff" and breadcrumb navigation
 * - 4 Metric KPI overview cards (Total Staffs, Available, Unavailable, Permanent) with rounded-xs & shadow-xs
 * - TanStack DataTable view with multi-select checkboxes (w-[50px] pl-5), custom avatars, and row actions
 * - AddStaffModal dialog with DatePicker for DOB & Joining Date (replaces #add_staff)
 * - EditStaffModal dialog with DatePicker
 * - ViewStaffModal dialog with Basic Info and Salary Info tabs (replaces #view_staff)
 * - DeleteConfirmModal dialog
 *
 * @module routes/hrm/staffs/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { apiClient } from "@/lib/api-client";
import {
  Plus,
  Users,
  UserCheck,
  UserMinus,
  ShieldCheck,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { StaffsTableView } from "@/features/hrm/staffs/components/StaffsTableView";
import { AddStaffModal } from "@/features/hrm/staffs/components/AddStaffModal";
import { EditStaffModal } from "@/features/hrm/staffs/components/EditStaffModal";
import { ViewStaffModal } from "@/features/hrm/staffs/components/ViewStaffModal";
import { INITIAL_STAFFS } from "@/features/hrm/staffs/data/mock-staffs";
import type {
  Staff,
  StaffFormData,
} from "@/features/hrm/staffs/types/staff";

export const Route = createFileRoute("/hrm/staffs/")({
  component: StaffsPage,
});

function adaptApiStaff(e: any): Staff {
  const joining = e.joining_date ? new Date(e.joining_date) : new Date();
  return {
    id: e.id,
    staffId: e.employee_number || `#STF${e.id.slice(0, 4)}`,
    name: `${e.first_name} ${e.last_name}`,
    avatar: undefined,
    role: e.department_name || "Clinical",
    designation: e.designation,
    phone: "+1 (555) 019-2832",
    email: e.email,
    dob: "15/01/1988",
    gender: "Male",
    bloodGroup: "O+",
    joiningDate: format(joining, "dd MMM yyyy"),
    staffType: e.employment_type === "FULL_TIME" ? "Permanent" : "Contract",
    addressLine1: "100 Healthcare Blvd",
    addressLine2: "Staff Quarters",
    country: "United States",
    state: "New York",
    city: "New York",
    pincode: "10001",
    status: e.status === "ACTIVE" ? "Available" : "Unavailable",
    salaryHistory: [],
  };
}

function StaffsPage() {
  const { data: apiStaffs } = useQuery<any[]>({
    queryKey: ["clinic-staffs"],
    queryFn: () => apiClient.get<any[]>("/clinic/staff"),
  });

  const [staffs, setStaffs] = useState<Staff[]>(INITIAL_STAFFS);

  useEffect(() => {
    if (apiStaffs && apiStaffs.length > 0) {
      setStaffs(apiStaffs.map(adaptApiStaff));
    }
  }, [apiStaffs]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  // Live KPI metrics
  const totalCount = staffs.length;
  const availableCount = staffs.filter((s) => s.status === "Available").length;
  const unavailableCount = staffs.filter((s) => s.status === "Unavailable").length;
  const permanentCount = staffs.filter((s) => s.staffType === "Permanent").length;

  // Handle Add Staff
  const handleAddStaff = (data: StaffFormData) => {
    const nextNum = staffs.length + 31;
    const formattedJoiningDate = data.joiningDate
      ? format(data.joiningDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");
    const formattedDob = data.dob
      ? format(data.dob, "dd/MM/yyyy")
      : "15/01/1995";

    const newStaff: Staff = {
      id: `stf-${Date.now()}`,
      staffId: `#STF0${nextNum}`,
      name: data.name,
      avatar: undefined,
      role: data.role,
      designation: data.designation,
      phone: data.phone,
      email: data.email,
      dob: formattedDob,
      gender: data.gender,
      bloodGroup: data.bloodGroup,
      joiningDate: formattedJoiningDate,
      staffType: data.staffType,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      country: data.country,
      state: data.state,
      city: data.city,
      pincode: data.pincode,
      status: data.status,
      salaryHistory: [],
    };

    setStaffs((prev) => [newStaff, ...prev]);
  };

  // Handle Edit Staff
  const handleSaveStaff = (updated: Staff) => {
    setStaffs((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  // Handle Delete Staff
  const handleDeleteStaff = () => {
    if (!selectedStaff) return;
    setStaffs((prev) => prev.filter((s) => s.id !== selectedStaff.id));
    setIsDeleteOpen(false);
    setSelectedStaff(null);
  };

  const handleTriggerView = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsViewOpen(true);
  };

  const handleTriggerEdit = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Staffs" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Staff
          </Button>
        }
      />

      {/* 4 Metric KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Staffs */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Total Staffs
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {totalCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Available Staffs */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Available Staffs
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {availableCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Unavailable Staffs */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Unavailable Staffs
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {unavailableCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <UserMinus className="w-5 h-5" />
          </div>
        </div>

        {/* Permanent Staffs */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Permanent Staffs
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {permanentCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Staffs TanStack Data Table */}
      <StaffsTableView
        staffs={staffs}
        onView={handleTriggerView}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Staff Modal */}
      <AddStaffModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddStaff}
      />

      {/* Edit Staff Modal */}
      <EditStaffModal
        isOpen={isEditOpen}
        staff={selectedStaff}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedStaff(null);
        }}
        onSave={handleSaveStaff}
      />

      {/* View Staff Modal */}
      <ViewStaffModal
        isOpen={isViewOpen}
        staff={selectedStaff}
        onClose={() => {
          setIsViewOpen(false);
          setSelectedStaff(null);
        }}
        onEdit={(stf) => {
          setSelectedStaff(stf);
          setIsEditOpen(true);
        }}
      />

      {/* Delete Staff Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Staff"
        description={
          selectedStaff
            ? `Are you sure you want to remove ${selectedStaff.name} (${selectedStaff.staffId}) from the staff registry?`
            : "Are you sure you want to delete this staff member?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedStaff(null);
        }}
        onConfirm={handleDeleteStaff}
      />
    </div>
  );
}

export default StaffsPage;
