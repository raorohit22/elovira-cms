/**
 * @file EditStaffModal.tsx
 * @description Centered Modal dialog for updating existing staff records in the HRM module.
 * Replaces the original modal (#edit_staff) from staffs.html.
 *
 * Implements:
 * - Pre-populated fields for personal, contact, and address data
 * - Standardized DatePicker component for DOB and Joining Date
 * - Role, Designation, Blood Group, and Staff Type selectors
 *
 * @module features/hrm/staffs/components/EditStaffModal
 */

import React, { useMemo, useState } from "react";
import { format, parse } from "date-fns";
import {
  Modal,
  Button,
  Input,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useClinicDesignations } from "@/lib/hooks/use-hrm";
import { useGeographicCountries } from "@/lib/hooks/use-geographic";
import { useRoles } from "@/lib/hooks/use-users";
import { usePermissions } from "@/hooks/use-permissions";
import type {
  Staff,
  StaffStatus,
  StaffGender,
  StaffBloodGroup,
  StaffType,
} from "../types/staff";
import { Camera, User } from "lucide-react";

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

function EditStaffBloodGroupItems({ current }: { current?: string }) {
  const { options } = useBloodGroupOptions();
  return (
    <>
      {mergeCurrentOption(options, current).map((bg) => (
        <SelectItem key={bg.value} value={bg.value} className="text-xs">
          {bg.label}
        </SelectItem>
      ))}
    </>
  );
}

export interface EditStaffModalProps {
  isOpen: boolean;
  staff: Staff | null;
  onClose: () => void;
  onSave: (updated: Staff) => void;
}

function parseSafeDate(dateStr?: string): Date {
  if (!dateStr) return new Date();
  try {
    if (dateStr.includes("/")) {
      const parsed = parse(dateStr, "dd/MM/yyyy", new Date());
      if (!isNaN(parsed.getTime())) return parsed;
    }
    const direct = new Date(dateStr);
    if (!isNaN(direct.getTime())) return direct;
  } catch {
    // Fallback
  }
  return new Date();
}

export const EditStaffModal: React.FC<EditStaffModalProps> = ({
  isOpen,
  staff,
  onClose,
  onSave,
}) => {
  if (!staff) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Staff"
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      {isOpen ? (
        <EditStaffForm
          key={staff.id}
          staff={staff}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};

interface EditStaffFormProps {
  staff: Staff;
  onClose: () => void;
  onSave: (updated: Staff) => void;
}

const EditStaffForm: React.FC<EditStaffFormProps> = ({
  staff,
  onClose,
  onSave,
}) => {
  const { data: designationRows = [] } = useClinicDesignations();
  const { data: countryRows = [] } = useGeographicCountries();
  const { hasPermission } = usePermissions();
  const { data: rbacRoles = [] } = useRoles(hasPermission("iam:roles:read"));

  const availableRoles = useMemo(() => {
    const names = rbacRoles
      .filter((r) => r.id !== "role_superadmin" && r.id !== "role_patient")
      .map((r) => r.name)
      .filter(Boolean);
    const base = names.length > 0 ? names : STAFF_ROLES;
    return staff.role && !base.includes(staff.role) ? [staff.role, ...base] : base;
  }, [rbacRoles, staff.role]);

  const designationOptions = useMemo(() => {
    const names = designationRows.map((d) => d.name).filter(Boolean);
    return names.length > 0 ? names : STAFF_DESIGNATION_DEFAULTS;
  }, [designationRows]);
  const countryOptions = useMemo(
    () => countryRows.map((c) => c.name).filter(Boolean),
    [countryRows],
  );

  const [name, setName] = useState(staff.name);
  const [role, setRole] = useState<string>(staff.role);
  const [designation, setDesignation] = useState<string>(staff.designation);
  const [phone, setPhone] = useState(staff.phone);
  const [email, setEmail] = useState(staff.email);
  const [dob, setDob] = useState<Date | undefined>(() => parseSafeDate(staff.dob));
  const [gender, setGender] = useState<StaffGender>(staff.gender);
  const [bloodGroup, setBloodGroup] = useState<StaffBloodGroup>(staff.bloodGroup);
  const [joiningDate, setJoiningDate] = useState<Date | undefined>(() =>
    parseSafeDate(staff.joiningDate),
  );
  const [staffType, setStaffType] = useState<StaffType>(staff.staffType);
  const [addressLine1, setAddressLine1] = useState(staff.addressLine1);
  const [addressLine2, setAddressLine2] = useState(staff.addressLine2 || "");
  const [selectedCountry, setSelectedCountry] = useState(staff.country || "");
  const [state, setState] = useState(staff.state);
  const [city, setCity] = useState(staff.city);
  const [pincode, setPincode] = useState(staff.pincode);
  const [status, setStatus] = useState<StaffStatus>(staff.status);

  const country = selectedCountry || countryOptions[0] || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedDob = dob ? format(dob, "dd/MM/yyyy") : staff.dob;
    const formattedJoiningDate = joiningDate
      ? format(joiningDate, "dd MMM yyyy")
      : staff.joiningDate;

    onSave({
      ...staff,
      name: name.trim(),
      role,
      designation,
      phone: phone.trim(),
      email: email.trim(),
      dob: formattedDob,
      gender,
      bloodGroup,
      joiningDate: formattedJoiningDate,
      staffType,
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      country,
      state: state.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      status,
    });

    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Staff Information */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            Staff Information
          </h4>

          {/* Profile Image Preview */}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center relative overflow-hidden group cursor-pointer">
              {staff.avatar ? (
                <img
                  src={staff.avatar}
                  alt={staff.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-slate-400" />
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {staff.name}
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                Staff ID: {staff.staffId}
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
              <Select value={role} onValueChange={(val) => setRole(val)}>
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
                  <EditStaffBloodGroupItems current={bloodGroup} />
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
              <Select value={country} onValueChange={(val) => setSelectedCountry(val)}>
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
            onClick={onClose}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Save Changes
          </Button>
        </div>
      </form>
  );
};
