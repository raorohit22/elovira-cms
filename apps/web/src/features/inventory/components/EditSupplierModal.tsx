/**
 * @file EditSupplierModal.tsx
 * @description Centered Modal dialog for modifying existing pharmaceutical supplier details.
 *
 * Implements:
 * - Pre-populated fields with active supplier entity
 * - Standardized DatePicker component for Contract Agreement Date
 * - Complete contact, category, status, and physical location editing
 *
 * @module features/inventory/components/EditSupplierModal
 */

import React, { useState } from "react";
import { format } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import type { Supplier, SupplierStatus } from "../types/inventory";

export interface EditSupplierModalProps {
  isOpen: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onSave: (updated: Supplier) => void;
}

function parseContractDate(dateStr?: string): Date {
  if (dateStr) {
    try {
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) return parsed;
    } catch {
      // Fallback below
    }
  }
  return new Date();
}

export const EditSupplierModal: React.FC<EditSupplierModalProps> = ({
  isOpen,
  supplier,
  onClose,
  onSave,
}) => {
  if (!supplier) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Supplier"
      className="sm:max-w-xl"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      {isOpen ? (
        <EditSupplierForm
          key={supplier.id}
          supplier={supplier}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};

interface EditSupplierFormProps {
  supplier: Supplier;
  onClose: () => void;
  onSave: (updated: Supplier) => void;
}

const EditSupplierForm: React.FC<EditSupplierFormProps> = ({
  supplier,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(supplier.name);
  const [category, setCategory] = useState(supplier.category);
  const [phone, setPhone] = useState(supplier.phone);
  const [email, setEmail] = useState(supplier.email);
  const [contactPerson, setContactPerson] = useState(supplier.contactPerson || "");
  const [contractDate, setContractDate] = useState<Date | undefined>(() =>
    parseContractDate(supplier.contractDate),
  );
  const [address, setAddress] = useState(supplier.address);
  const [city, setCity] = useState(supplier.city || "");
  const [country, setCountry] = useState(supplier.country || "USA");
  const [status, setStatus] = useState<SupplierStatus>(supplier.status);
  const [notes, setNotes] = useState(supplier.notes || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedContractDate = contractDate
      ? format(contractDate, "dd MMM yyyy")
      : supplier.contractDate || format(new Date(), "dd MMM yyyy");

    onSave({
      ...supplier,
      name: name.trim(),
      category,
      phone: phone.trim(),
      email: email.trim(),
      contactPerson: contactPerson.trim(),
      contractDate: formattedContractDate,
      address: address.trim(),
      city: city.trim(),
      country: country.trim(),
      status,
      notes: notes.trim(),
    });

    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Supplier Name */}
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Supplier Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              placeholder="e.g. MedSupply Co."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Category */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Supplier Type <span className="text-rose-500">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Pharmaceutical Distributor">
                  Pharmaceutical Distributor
                </SelectItem>
                <SelectItem value="Manufacturer">Manufacturer</SelectItem>
                <SelectItem value="Generic Medicine Supplier">
                  Generic Medicine Supplier
                </SelectItem>
                <SelectItem value="Consumables & Devices">
                  Consumables & Devices
                </SelectItem>
                <SelectItem value="Injectables & Vaccines">
                  Injectables & Vaccines
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as SupplierStatus)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contact Person */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Contact Person / Representative
            </Label>
            <Input
              placeholder="e.g. John Doe"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Contract Date with DatePicker */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Contract Agreement Date
            </Label>
            <DatePicker
              date={contractDate}
              setDate={setContractDate}
              placeholder="Select contract date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Phone */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Phone Number <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              placeholder="+1 205 555 0176"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Email */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Email Address <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              type="email"
              placeholder="contact@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* City */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              City / State
            </Label>
            <Input
              placeholder="Ohio"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Country */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Country
            </Label>
            <Input
              placeholder="USA"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Physical Street Address
            </Label>
            <Textarea
              rows={2}
              placeholder="Suite / Street, Logistics Park, Building 4"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="text-sm rounded-sm resize-none"
            />
          </div>

          {/* Notes */}
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Vendor Terms & Notes
            </Label>
            <Textarea
              rows={2}
              placeholder="Payment terms NET 30, preferential emergency fulfillment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-sm rounded-sm resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
  );
};
