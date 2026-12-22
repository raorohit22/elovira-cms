/**
 * @file index.tsx
 * @description HRM - Staffs directory route wired cleanly to `/clinic/staff`.
 * @module routes/hrm/staffs/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus, Users, UserCheck, UserMinus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { StaffsTableView } from "@/features/hrm/staffs/components/StaffsTableView";
import { AddStaffModal } from "@/features/hrm/staffs/components/AddStaffModal";
import { EditStaffModal } from "@/features/hrm/staffs/components/EditStaffModal";
import { ViewStaffModal } from "@/features/hrm/staffs/components/ViewStaffModal";
import type { Staff, StaffBloodGroup, StaffFormData, StaffGender, StaffType } from "@/features/hrm/staffs/types/staff";
import {
  useClinicDepartmentsList,
  useClinicStaffList,
  useStaffMutations,
  type ApiStaffRow,
} from "@/lib/hooks/use-hrm";
import { useCreateUser, useRoles, type Role } from "@/lib/hooks/use-users";
import { usePermissions } from "@/hooks/use-permissions";
import { resolveRoleTokensToNames } from "@/lib/role-display";

function adaptApiStaff(e: ApiStaffRow, rbacRoles: readonly Role[]): Staff {
  const joining = e.joining_date ? new Date(e.joining_date) : new Date();
  const gender: StaffGender = e.gender === "Female" || e.gender === "Other" ? e.gender : "Male";
  const staffType: StaffType =
    e.staff_type === "Contract" || e.staff_type === "Part-time"
      ? e.staff_type
      : e.employment_type === "CONTRACT"
        ? "Contract"
        : "Permanent";
  const resolvedRole =
    resolveRoleTokensToNames([e.role_name], undefined, rbacRoles)[0] ||
    e.department_name ||
    "Clinical";

  return {
    id: e.id,
    staffId: e.employee_number || `#STF${e.id.slice(0, 4)}`,
    name: `${e.first_name} ${e.last_name}`.trim(),
    avatar: e.avatar_url || undefined,
    role: resolvedRole,
    designation: e.designation || "Staff",
    phone: e.phone || "—",
    email: e.email,
    dob: e.dob || "—",
    gender,
    bloodGroup: (e.blood_group as StaffBloodGroup) || "O+",
    joiningDate: format(joining, "dd MMM yyyy"),
    staffType,
    addressLine1: e.address1 || "—",
    addressLine2: e.address2 || undefined,
    country: e.country || "—",
    state: e.state || "—",
    city: e.city || "—",
    pincode: e.pincode || "—",
    status: String(e.status).toUpperCase() === "ACTIVE" ? "Available" : "Unavailable",
    salaryHistory: [],
  };
}

function StaffsPage() {
  const { hasPermission } = usePermissions();
  const { data: rbacRoles = [] } = useRoles(hasPermission("iam:roles:read"));
  const { data: apiStaffs = [] } = useClinicStaffList();
  const { data: deptRows = [] } = useClinicDepartmentsList();
  const { create, update, remove } = useStaffMutations();
  const createUser = useCreateUser();
  const staffs = useMemo(() => apiStaffs.map((row) => adaptApiStaff(row, rbacRoles)), [apiStaffs, rbacRoles]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  const totalCount = staffs.length;
  const availableCount = staffs.filter((s) => s.status === "Available").length;
  const unavailableCount = staffs.filter((s) => s.status === "Unavailable").length;
  const permanentCount = staffs.filter((s) => s.staffType === "Permanent").length;

  const handleAddStaff = async (data: StaffFormData) => {
    const dept = deptRows.find((d) => d.department_name.toLowerCase() === data.role.toLowerCase());
    try {
      await create.mutateAsync({
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        designation: data.designation,
        departmentId: dept?.id,
        staffType: data.staffType,
        gender: data.gender,
        dob: data.dob ? format(data.dob, "dd/MM/yyyy") : undefined,
        bloodGroup: data.bloodGroup,
        dateOfJoining: data.joiningDate ? format(data.joiningDate, "yyyy-MM-dd") : undefined,
        status: data.status === "Available" ? "ACTIVE" : "INACTIVE",
        address1: data.addressLine1,
        address2: data.addressLine2,
        country: data.country,
        state: data.state,
        city: data.city,
        pincode: data.pincode,
      });
      toast.success("Staff member added");

      if (data.createLogin && data.loginPassword && data.email) {
        try {
          await createUser.mutateAsync({
            fullName: data.name,
            email: data.email,
            password: data.loginPassword,
            roles: data.assignedRoleIds?.length ? data.assignedRoleIds : [data.role],
            isActive: data.status === "Available",
          });
          toast.success(`Provisioned login account & role access for ${data.email}`);
        } catch (userErr: unknown) {
          const msg =
            userErr && typeof userErr === "object" && "message" in userErr
              ? String((userErr as { message: unknown }).message)
              : "Check Users & Access";
          toast.warning(`Staff profile saved, but login creation failed: ${msg}`);
        }
      }
    } catch {
      toast.error("Failed to create staff member");
    }
  };

  const handleSaveStaff = async (updated: Staff) => {
    try {
      await update.mutateAsync({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        designation: updated.designation,
        staffType: updated.staffType,
        bloodGroup: updated.bloodGroup,
        country: updated.country,
        city: updated.city,
        address1: updated.addressLine1,
        status: updated.status === "Available" ? "ACTIVE" : "INACTIVE",
      });
      toast.success("Staff member updated");
    } catch {
      toast.error("Failed to update staff member");
    }
  };

  const handleDeleteStaff = async () => {
    if (!selectedStaff) return;
    try {
      await remove.mutateAsync(selectedStaff.id);
      toast.success("Staff member removed");
      setIsDeleteOpen(false);
      setSelectedStaff(null);
    } catch {
      toast.error("Failed to remove staff member");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "HRM", path: "#" }, { title: "Staffs" }]}
        actions={
          <PermissionGate permission="clinic:staff:write">
            <Button
              size="sm"
              onClick={() => setIsAddOpen(true)}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Staff
            </Button>
          </PermissionGate>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Staffs", value: totalCount, icon: Users, box: "border-primary/30 bg-primary/10 text-primary" },
          { label: "Available Staffs", value: availableCount, icon: UserCheck, box: "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" },
          { label: "Unavailable Staffs", value: unavailableCount, icon: UserMinus, box: "border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400" },
          { label: "Permanent Staffs", value: permanentCount, icon: ShieldCheck, box: "border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">{card.label}</p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{card.value}</h2>
              </div>
              <div className={`w-10 h-10 rounded-xs border flex items-center justify-center shrink-0 ${card.box}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <StaffsTableView
        staffs={staffs}
        onView={(staff) => {
          setSelectedStaff(staff);
          setIsViewOpen(true);
        }}
        onEdit={(staff) => {
          setSelectedStaff(staff);
          setIsEditOpen(true);
        }}
        onDelete={(staff) => {
          setSelectedStaff(staff);
          setIsDeleteOpen(true);
        }}
      />

      <AddStaffModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddStaff} />
      <EditStaffModal isOpen={isEditOpen} staff={selectedStaff} onClose={() => { setIsEditOpen(false); setSelectedStaff(null); }} onSave={handleSaveStaff} />
      <ViewStaffModal
        isOpen={isViewOpen}
        staff={selectedStaff}
        onClose={() => { setIsViewOpen(false); setSelectedStaff(null); }}
        onEdit={(stf) => { setSelectedStaff(stf); setIsEditOpen(true); }}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Staff"
        description={
          selectedStaff
            ? `Are you sure you want to remove ${selectedStaff.name} (${selectedStaff.staffId}) from the staff registry?`
            : "Are you sure you want to delete this staff member?"
        }
        onClose={() => { setIsDeleteOpen(false); setSelectedStaff(null); }}
        onConfirm={handleDeleteStaff}
      />
    </div>
  );
}

export default StaffsPage;
