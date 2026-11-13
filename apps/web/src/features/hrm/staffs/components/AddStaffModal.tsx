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

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PREDEFINED_ROLES,
  PREDEFINED_DESIGNATIONS,
  PREDEFINED_BLOOD_GROUPS,
  PREDEFINED_STAFF_TYPES,
  PREDEFINED_COUNTRIES,
} from "../data/mock-staffs";
import type {
  StaffFormData,
  StaffStatus,
  StaffGender,
  StaffBloodGroup,
  StaffType,
} from "../types/staff";
import { Camera, User } from "lucide-react";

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
  const [name, setName] = useState("");
  const [role, setRole] = useState<string>(PREDEFINED_ROLES[0]);
  const [designation, setDesignation] = useState<string>(PREDEFINED_DESIGNATIONS[0]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState<Date | undefined>(new Date(1995, 0, 15));
  const [gender, setGender] = useState<StaffGender>("Male");
  const [bloodGroup, setBloodGroup] = useState<StaffBloodGroup>("O+");
  const [joiningDate, setJoiningDate] = useState<Date | undefined>(new Date());
  const [staffType, setStaffType] = useState<StaffType>("Permanent");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [country, setCountry] = useState(PREDEFINED_COUNTRIES[0]);
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<StaffStatus>("Available");

  const resetForm = () => {
    setName("");
    setRole(PREDEFINED_ROLES[0]);
    setDesignation(PREDEFINED_DESIGNATIONS[0]);
    setPhone("");
    setEmail("");
    setDob(new Date(1995, 0, 15));
    setGender("Male");
    setBloodGroup("O+");
    setJoiningDate(new Date());
    setStaffType("Permanent");
    setAddressLine1("");
    setAddressLine2("");
    setCountry(PREDEFINED_COUNTRIES[0]);
    setState("");
    setCity("");
    setPincode("");
    setStatus("Available");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      role,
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
      country,
      state: state.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      status,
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name <span className="text-rose-500">*</span>
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Role <span className="text-rose-500">*</span>
              </label>
              <Select value={role} onValueChange={(val) => setRole(val)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {PREDEFINED_ROLES.map((r) => (
                    <SelectItem key={r} value={r} className="text-xs">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Designation */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Designation <span className="text-rose-500">*</span>
              </label>
              <Select
                value={designation}
                onValueChange={(val) => setDesignation(val)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Designation" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {PREDEFINED_DESIGNATIONS.map((d) => (
                    <SelectItem key={d} value={d} className="text-xs">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Staff Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Staff Type
              </label>
              <Select
                value={staffType}
                onValueChange={(val) => setStaffType(val as StaffType)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {PREDEFINED_STAFF_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Number <span className="text-rose-500">*</span>
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <Input
                type="email"
                placeholder="staff@preclinic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>

            {/* Date of Birth (DatePicker) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Birth (DOB) <span className="text-rose-500">*</span>
              </label>
              <DatePicker
                date={dob}
                setDate={setDob}
                placeholder="Select date of birth"
              />
            </div>

            {/* Gender */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Gender <span className="text-rose-500">*</span>
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Blood Group <span className="text-rose-500">*</span>
              </label>
              <Select
                value={bloodGroup}
                onValueChange={(val) => setBloodGroup(val as StaffBloodGroup)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Blood Group" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {PREDEFINED_BLOOD_GROUPS.map((bg) => (
                    <SelectItem key={bg} value={bg} className="text-xs">
                      {bg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date of Joining (DatePicker) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Joining <span className="text-rose-500">*</span>
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Address Line 1
              </label>
              <Input
                placeholder="Street address, P.O. box"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Address 2 */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Address Line 2
              </label>
              <Input
                placeholder="Apartment, suite, unit, building, floor"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Country */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Country
              </label>
              <Select value={country} onValueChange={(val) => setCountry(val)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {PREDEFINED_COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* State */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                State / Province
              </label>
              <Input
                placeholder="e.g. California"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                City
              </label>
              <Input
                placeholder="e.g. Los Angeles"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* Pincode */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Pincode / Zip Code
              </label>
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
