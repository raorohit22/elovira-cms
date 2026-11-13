/**
 * @file NurseProfileSettingsForm.tsx
 * @description Nurse profile and credential settings form matching nurses-profile-settings.html.
 *
 * @module features/nurse-portal/settings/components/NurseProfileSettingsForm
 */

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import user10 from "@/assets/img/users/user-10.jpg";

export const NurseProfileSettingsForm: React.FC = () => {
  const [firstName, setFirstName] = useState("Nancy");
  const [lastName, setLastName] = useState("Green");
  const [email, setEmail] = useState("nancy.green@preclinic.com");
  const [phone, setPhone] = useState("+1 555 234 5678");
  const [department, setDepartment] = useState("ICU & Critical Care");
  const [licenseNumber, setLicenseNumber] = useState("RN-8849204");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Nurse profile updated successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Basic Information</h2>
        <p className="text-xs text-muted-foreground">
          Update your personal nursing profile, department, and registration
        </p>
      </div>

      {/* Profile Photo */}
      <div className="flex items-center gap-4">
        <div className="relative group">
          <img
            src={user10}
            alt="Nancy Green"
            className="h-16 w-16 rounded-full object-cover border-2 border-primary/20"
          />
          <button
            type="button"
            className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center shadow-xs"
          >
            <Camera className="h-3 w-3" />
          </button>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-foreground">Nancy Green, RN</h4>
          <p className="text-[11px] text-muted-foreground">Registered Nurse &middot; Critical Care Unit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            First Name <span className="text-destructive">*</span>
          </label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="h-8 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Last Name <span className="text-destructive">*</span>
          </label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="h-8 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Email Address <span className="text-destructive">*</span>
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-8 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Contact Number <span className="text-destructive">*</span>
          </label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-8 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Assigned Ward / Department
          </label>
          <Input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="h-8 text-xs rounded-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Nursing License ID
          </label>
          <Input
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            className="h-8 text-xs rounded-xs"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
