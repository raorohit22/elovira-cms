/**
 * @file AddSupplierModal.tsx
 * @description Centered Modal dialog for registering a new pharmaceutical vendor or supplier.
 * Replaces the original drawer offcanvas (#add_supplier) from suppliers.html.
 *
 * Implements:
 * - Supplier company name and category taxonomy
 * - Contact representative credentials (phone, email, contact person)
 * - Standardized DatePicker component for Contract Effective Date
 * - Facility physical location (address, city, country)
 * - Supplier operational status selector
 *
 * @module features/inventory/components/AddSupplierModal
 */

import React, { useState } from "react";
import { format } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SupplierFormData, SupplierStatus } from "../types/inventory";

export interface AddSupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: SupplierFormData) => void;
}

export const AddSupplierModal: React.FC<AddSupplierModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Pharmaceutical Distributor");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [contractDate, setContractDate] = useState<Date | undefined>(new Date());
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("USA");
  const [status, setStatus] = useState<SupplierStatus>("Active");
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setName("");
    setCategory("Pharmaceutical Distributor");
    setPhone("");
    setEmail("");
    setContactPerson("");
    setContractDate(new Date());
    setAddress("");
    setCity("");
    setCountry("USA");
    setStatus("Active");
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedContractDate = contractDate
      ? format(contractDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");

    onAdd({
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
      title="Add Supplier"
      className="sm:max-w-xl"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Supplier Name */}
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Supplier Name <span className="text-rose-500">*</span>
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Supplier Type <span className="text-rose-500">*</span>
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Status <span className="text-rose-500">*</span>
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Contact Person / Representative
            </label>
            <Input
              placeholder="e.g. John Doe"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Contract Date with DatePicker */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Contract Agreement Date
            </label>
            <DatePicker
              date={contractDate}
              setDate={setContractDate}
              placeholder="Select contract date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Phone Number <span className="text-rose-500">*</span>
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Email Address <span className="text-rose-500">*</span>
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              City / State
            </label>
            <Input
              placeholder="Ohio"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Country */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Country
            </label>
            <Input
              placeholder="USA"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Physical Street Address
            </label>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Vendor Terms & Notes
            </label>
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs"
          >
            Add Supplier
          </Button>
        </div>
      </form>
    </Modal>
  );
};
