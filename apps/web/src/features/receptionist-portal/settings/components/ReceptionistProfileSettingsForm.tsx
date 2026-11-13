/**
 * @file ReceptionistProfileSettingsForm.tsx
 * @description Receptionist Profile Settings form matching receptionist-profile-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistProfileSettingsForm
 */

import React, { useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import user11 from "@/assets/img/users/user-11.jpg";

export const ReceptionistProfileSettingsForm: React.FC = () => {
  const [firstName, setFirstName] = useState("Laura");
  const [lastName, setLastName] = useState("Bennett");
  const [email, setEmail] = useState("laura.bennett@preclinic.com");
  const [phone, setPhone] = useState("+1 555-019-2834");
  const [address1, setAddress1] = useState("4517 Washington Ave.");
  const [address2, setAddress2] = useState("Suite 300");
  const [country, setCountry] = useState("United States");
  const [state, setState] = useState("Kentucky");
  const [city, setCity] = useState("Louisville");
  const [pincode, setPincode] = useState("40202");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile settings updated successfully!");
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Basic Information</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Update your front-desk profile details and contact preferences.
        </p>
      </div>

      {/* Avatar Row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
        <label className="text-xs font-semibold text-foreground sm:w-40">
          Profile Image <span className="text-rose-500">*</span>
        </label>
        <div className="flex items-center gap-4">
          <img
            src={user11}
            alt="Laura Bennett"
            className="h-16 w-16 rounded-full object-cover border-2 border-primary/20"
          />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-xs"
              onClick={() => toast.info("Select image to upload")}
            >
              <Upload className="h-3.5 w-3.5 mr-1" />
              Upload New
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-rose-500 hover:text-rose-600 rounded-xs"
              onClick={() => toast.info("Image reset to default")}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Remove
            </Button>
          </div>
        </div>
      </div>

      {/* Name row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            First Name <span className="text-rose-500">*</span>
          </label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="h-9 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Last Name <span className="text-rose-500">*</span>
          </label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="h-9 text-xs rounded-xs"
            required
          />
        </div>
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Email <span className="text-rose-500">*</span>
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-9 text-xs rounded-xs"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-9 text-xs rounded-xs"
            required
          />
        </div>
      </div>

      {/* Address */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Address Line 1
          </label>
          <Input
            value={address1}
            onChange={(e) => setAddress1(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Address Line 2
          </label>
          <Input
            value={address2}
            onChange={(e) => setAddress2(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
      </div>

      {/* Location Details */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Country
          </label>
          <Input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            State
          </label>
          <Input
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            City
          </label>
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Pincode
          </label>
          <Input
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => toast.info("Changes reverted")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
