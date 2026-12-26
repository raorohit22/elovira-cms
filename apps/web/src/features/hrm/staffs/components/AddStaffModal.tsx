/**
 * @file AddStaffModal.tsx
 * @description Centered Modal dialog for adding a new staff member to the HRM registry.
 * Replaces the original modal (#add_staff) from staffs.html.
 *
 * Implements all fields from staffs.html:
 * - Profile Image placeholder / upload trigger
 * - Staff Information: Name, Role, Designation, Staff Type
 * - Contact Information: Phone Number, Email, DOB (DatePicker), Gender, Blood Group, Joining Date (DatePicker)
 * - Address Information: Address 1, Address 2, Country, State, City, Pincode
 * - Status selector (Available / Unavailable)
 *
 * @module features/hrm/staffs/components/AddStaffModal
 */

import React, { useMemo, useState } from "react";
import {
  Modal,
  Button,
  Checkbox,
  Input,
  Label,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useClinicDesignations } from "@/lib/hooks/use-hrm";
import { useGeographicCountries } from "@/lib/hooks/use-geographic";
import { useRoles } from "@/lib/hooks/use-users";
import { usePermissions } from "@/hooks/use-permissions";
import type {
  StaffFormData,
  StaffStatus,
  StaffGender,
  StaffBloodGroup,
  StaffType,
} from "../types/staff";
import { Camera, KeyRound, User } from "lucide-react";

const STAFF_ROLES = [
  "Admin",
  "Reception",
  "Nurse",
  "Nurse (RN)",
  "Nurse Practitioner",
  "Doctor",
  "Technician",
  "Billing",
  "Pharmacy",
];

const STAFF_DESIGNATION_DEFAULTS = [
  "Admin Officer",
  "Front Office Executive",
  "Staff Nurse",
  "Medical Recorder",
  "Billing Executive",
  "HR Executive",
];

const STAFF_TYPES: StaffType[] = ["Permanent", "Contract", "Part-time"];
import { mergeCurrentOption, useBloodGroupOptions } from "@/lib/hooks/use-master-options";

export interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: StaffFormData) => void;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const { data: designationRows = [] } = useClinicDesignations();
  const { data: countryRows = [] } = useGeographicCountries();
  const { options: bloodGroupMasterOpts } = useBloodGroupOptions();
  const { hasPermission } = usePermissions();
  const canReadRoles = hasPermission("iam:roles:read");
  const canCreateUsers = hasPermission("users:write");
  const { data: rbacRoles = [] } = useRoles(canReadRoles);

  const staffRbacRoles = useMemo(
    () => rbacRoles.filter((r) => r.id !== "role_superadmin" && r.id !== "role_patient"),
    [rbacRoles],
  );
  const availableRoles = useMemo(() => {
    const names = staffRbacRoles.map((r) => r.name).filter(Boolean);
    return names.length > 0 ? names : STAFF_ROLES;
  }, [staffRbacRoles]);

  const designationOptions = useMemo(() => {
    const names = designationRows.map((d) => d.name).filter(Boolean);
    return names.length > 0 ? names : STAFF_DESIGNATION_DEFAULTS;
  }, [designationRows]);
  const countryOptions = useMemo(
    () => countryRows.map((c) => c.name).filter(Boolean),
    [countryRows],
  );

  const [name, setName] = useState("");
  const [role, setRole] = useState<string>("");
  const [designation, setDesignation] = useState<string>(STAFF_DESIGNATION_DEFAULTS[0]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState<Date | undefined>(new Date(1995, 0, 15));
  const [gender, setGender] = useState<StaffGender>("Male");
  const [bloodGroup, setBloodGroup] = useState<StaffBloodGroup>("O+");
  const [joiningDate, setJoiningDate] = useState<Date | undefined>(new Date());
  const [staffType, setStaffType] = useState<StaffType>("Permanent");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<StaffStatus>("Available");
  const [createLogin, setCreateLogin] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [assignedRoleIds, setAssignedRoleIds] = useState<string[]>([]);

  const activeRole = useMemo(
    () => (role && availableRoles.includes(role) ? role : (availableRoles[0] || role || STAFF_ROLES[0])),
    [availableRoles, role],
  );
  const selectedCountry = country || countryOptions[0] || "";

  const resetForm = () => {
    setName("");
    setRole("");
    setDesignation(designationOptions[0] || STAFF_DESIGNATION_DEFAULTS[0]);
    setPhone("");
    setEmail("");
    setDob(new Date(1995, 0, 15));
    setGender("Male");
    setBloodGroup("O+");
    setJoiningDate(new Date());
    setStaffType("Permanent");
    setAddressLine1("");
    setAddressLine2("");
    setCountry(countryOptions[0] || "");
    setState("");
    setCity("");
    setPincode("");
    setStatus("Available");
    setCreateLogin(false);
    setLoginPassword("");
    setAssignedRoleIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (createLogin && loginPassword.length < 8) return;

    const matchedPrimaryRole = staffRbacRoles.find(
      (r) => r.name.toLowerCase() === activeRole.toLowerCase(),
    );
    const effectiveRoleIds =
      assignedRoleIds.length > 0
        ? assignedRoleIds
        : matchedPrimaryRole
          ? [matchedPrimaryRole.id]
          : [activeRole];

    onAdd({
      name: name.trim(),
      role: activeRole,
      designation,
      phone: phone.trim(),
      email: email.trim(),
      dob,
      gender,
      bloodGroup,
      joiningDate,
      staffType,
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      country: selectedCountry,
      state: state.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      status,
      createLogin,
      loginPassword: createLogin ? loginPassword : undefined,
      assignedRoleIds: createLogin ? effectiveRoleIds : undefined,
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
      title="New Staff"
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Staff Information */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            Staff Information
          </h4>

          {/* Profile Image Upload Preview */}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center relative overflow-hidden group cursor-pointer">
              <User className="w-8 h-8 text-slate-400 group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Profile Photo
              </p>
              <p className="text-[11px] text-slate-500">
                JPG, PNG or GIF up to 2MB
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                placeholder="e.g. James Adair"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Role <span className="text-rose-500">*</span>
              </Label>
              <Select value={activeRole} onValueChange={(val) => setRole(val)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {availableRoles.map((r) => (
                    <SelectItem key={r} value={r} className="text-xs">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Designation */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Designation <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={designation}
                onValueChange={(val) => setDesignation(val)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Designation" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {designationOptions.map((d) => (
                    <SelectItem key={d} value={d} className="text-xs">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Staff Type */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Staff Type
              </Label>
              <Select
                value={staffType}
                onValueChange={(val) => setStaffType(val as StaffType)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {STAFF_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status
              </Label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as StaffStatus)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Available" className="text-xs">
                    Available
                  </SelectItem>
                  <SelectItem value="Unavailable" className="text-xs">
                    Unavailable
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Personal Information */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            Contact & Personal Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                placeholder="+1 555-0199"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="h-9 text-xs font-mono"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address <span className="text-rose-500">*</span>
              </Label>
              <Input
                type="email"
                placeholder="staff@elovira.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>

            {/* Date of Birth (DatePicker) */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Birth (DOB) <span className="text-rose-500">*</span>
              </Label>
              <DatePicker
                date={dob}
                setDate={setDob}
                placeholder="Select date of birth"
              />
            </div>

            {/* Gender */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Gender <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={gender}
                onValueChange={(val) => setGender(val as StaffGender)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Male" className="text-xs">
                    Male
                  </SelectItem>
                  <SelectItem value="Female" className="text-xs">
                    Female
                  </SelectItem>
                  <SelectItem value="Other" className="text-xs">
                    Other
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Blood Group */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Blood Group <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={bloodGroup}
                onValueChange={(val) => setBloodGroup(val as StaffBloodGroup)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Blood Group" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {mergeCurrentOption(bloodGroupMasterOpts, bloodGroup).map((bg) => (
                    <SelectItem key={bg.value} value={bg.value} className="text-xs">
                      {bg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date of Joining (DatePicker) */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Joining <span className="text-rose-500">*</span>
              </Label>
              <DatePicker
                date={joiningDate}
                setDate={setJoiningDate}
                placeholder="Select joining date"
              />
            </div>
          </div>
        </div>

        {canCreateUsers && canReadRoles && (
          <div className="p-3.5 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-3">
            <Label className="flex items-center gap-2.5 cursor-pointer">
              <Checkbox
                checked={createLogin}
                onCheckedChange={(checked) => setCreateLogin(Boolean(checked))}
              />
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <KeyRound className="w-3.5 h-3.5 text-primary" />
                Provision Login Credentials & RBAC Access Role
              </span>
            </Label>

            {createLogin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="staff-login-password" className="text-xs font-medium">
                    Initial Login Password <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="staff-login-password"
                    type="password"
                    placeholder="Minimum 8 characters"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    minLength={8}
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Assigned Access Roles</Label>
                  <div className="max-h-24 overflow-y-auto border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xs p-2 space-y-1">
                    {staffRbacRoles.map((rbacRole) => (
                      <Label key={rbacRole.id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <Checkbox
                          checked={assignedRoleIds.includes(rbacRole.id)}
                          onCheckedChange={() =>
                            setAssignedRoleIds((prev) =>
                              prev.includes(rbacRole.id)
                                ? prev.filter((id) => id !== rbacRole.id)
                                : [...prev, rbacRole.id],
                            )
                          }
                        />
                        <span>{rbacRole.name}</span>
                      </Label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 3: Address Information */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            Address Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Address 1 */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Address Line 1
              </Label>
              <Input
                placeholder="Street address, P.O. box"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Address 2 */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Address Line 2
              </Label>
              <Input
                placeholder="Apartment, suite, unit, building, floor"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Country */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Country
              </Label>
              <Select value={selectedCountry} onValueChange={(val) => setCountry(val)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {countryOptions.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* State */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                State / Province
              </Label>
              <Input
                placeholder="e.g. California"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                City
              </Label>
              <Input
                placeholder="e.g. Los Angeles"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Pincode */}
            <div className="space-y-1.5">
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Pincode / Zip Code
              </Label>
              <Input
                placeholder="e.g. 90001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="h-9 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Add Staff
          </Button>
        </div>
      </form>
    </Modal>
  );
};
