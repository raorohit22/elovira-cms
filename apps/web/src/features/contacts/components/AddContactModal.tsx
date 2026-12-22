/**
 * Staff Contact Creation Modal Dialog Component
 *
 * Controlled modal form for authoring staff profiles:
 * - Avatar placeholder upload area.
 * - First Name and Last Name inputs.
 * - Business email address and telephone contact.
 * - Departmental role select (Doctor, Nurse, Admin, Receptionist).
 *
 * @module features/contacts/components/AddContactModal
 */

import React from "react";
import { ImageIcon } from "lucide-react";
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

export interface AddContactModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  firstName: string;
  setFirstName: (val: string) => void;
  lastName: string;
  setLastName: (val: string) => void;
  contactEmail: string;
  setContactEmail: (val: string) => void;
  contactPhone: string;
  setContactPhone: (val: string) => void;
  role: string;
  setRole: (val: string) => void;
  roleOptions?: string[];
}

const DEFAULT_CONTACT_TYPES = [
  "Doctor",
  "Nurse",
  "Receptionist",
  "Pharmacist",
  "Lab Technician",
  "Admin",
  "External Contact",
];

/**
 * AddContactModal Component
 *
 * Dedicated modal for creating contacts with image preview & responsive inputs.
 */
export const AddContactModal: React.FC<AddContactModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  contactEmail,
  setContactEmail,
  contactPhone,
  setContactPhone,
  role,
  setRole,
  roleOptions,
}) => {
  const effectiveRoleOptions = roleOptions && roleOptions.length > 0 ? roleOptions : DEFAULT_CONTACT_TYPES;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Contact"
      className="sm:max-w-lg"
    >
      <form onSubmit={onSubmit} className="bg-white dark:bg-slate-900 h-full">
        <div className="p-2">
          {/* Avatar Upload */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-16 h-16 rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <ImageIcon className="w-6 h-6 text-slate-400" />
            </div>
            <div className="flex flex-col items-start gap-1">
              <div className="relative overflow-hidden">
                <Button
                  size="sm"
                  type="button"
                  className="pointer-events-none bg-primary hover:bg-primary-hover text-white"
                >
                  <ImageIcon className="w-4 h-4 mr-1.5" />
                  Upload Image
                </Button>
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <span className="text-xs text-slate-500">
                JPG or PNG format, not exceeding 5MB.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <Label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                First Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
                required
              />
            </div>
            <div>
              <Label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Last Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <Label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
                required
              />
            </div>
            <div>
              <Label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Phone <span className="text-red-500">*</span>
              </Label>
              <Input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <Label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
              Contact Type <span className="text-red-500">*</span>
            </Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {effectiveRoleOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onClose(false)}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-white">
            Add Contact
          </Button>
        </div>
      </form>
    </Modal>
  );
};
