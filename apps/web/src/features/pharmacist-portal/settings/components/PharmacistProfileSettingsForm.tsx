/**
 * @file PharmacistProfileSettingsForm.tsx
 * @description Pharmacist personal & professional profile settings form matching pharmacist-profile-settings.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistProfileSettingsForm
 */

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const PharmacistProfileSettingsForm: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: "Sarah",
    lastName: "Mills",
    email: "sarah.mills@example.com",
    phone: "+1 415 555 0192",
    licenseNumber: "RPh-8849201",
    department: "Central Inpatient Pharmacy",
    address: "742 Evergreen Terrace",
    city: "Springfield",
    state: "Oregon",
    country: "United States",
    postalCode: "97477",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Pharmacist profile information saved successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Basic Information
        </h2>
      </div>

      {/* Profile Image */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <Label className="w-36 text-xs font-medium text-slate-700 dark:text-slate-300">
          Profile Image <span className="text-rose-500">*</span>
        </Label>
        <div className="relative w-20 h-20 rounded-full group cursor-pointer">
          <img
            src="/assets/img/users/user-08.jpg"
            alt="Sarah Mills"
            className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700"
            onError={(e) => {
              e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
            }}
          />
          <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>

      {/* Grid Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            First Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Last Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Email Address <span className="text-rose-500">*</span>
          </Label>
          <Input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Phone Number <span className="text-rose-500">*</span>
          </Label>
          <Input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            License Number (RPh) <span className="text-rose-500">*</span>
          </Label>
          <Input
            name="licenseNumber"
            value={formData.licenseNumber}
            onChange={handleChange}
            required
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Department / Facility
          </Label>
          <Input
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>
      </div>

      {/* Address Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="md:col-span-2">
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Street Address
          </Label>
          <Input
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">City</Label>
          <Input
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">State</Label>
          <Input
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">Country</Label>
          <Input
            name="country"
            value={formData.country}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Postal Code
          </Label>
          <Input
            name="postalCode"
            value={formData.postalCode}
            onChange={handleChange}
            className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
