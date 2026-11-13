/**
 * @file PatientProfileSettingsForm.tsx
 * @description Patient profile settings form matching patient-profile-settings.html.
 *
 * @module features/patient-portal/settings/components/PatientProfileSettingsForm
 */

import React, { useState } from "react";
import { Camera, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import user02 from "@/assets/img/users/user-02.jpg";

export const PatientProfileSettingsForm: React.FC = () => {
  const [firstName, setFirstName] = useState("Carol");
  const [lastName, setLastName] = useState("Lam");
  const [email, setEmail] = useState("carol.lam@example.com");
  const [phone, setPhone] = useState("+1 555-019-2831");
  const [dob, setDob] = useState("1992-06-14");
  const [gender, setGender] = useState("Female");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [allergies, setAllergies] = useState("Penicillin, Peanuts");
  const [address, setAddress] = useState("742 Evergreen Terrace");
  const [city, setCity] = useState("Springfield");
  const [state, setState] = useState("Oregon");
  const [emergencyContact, setEmergencyContact] = useState("Robert Lam (Spouse) - +1 555-019-2832");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile updated successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
          Personal Information
        </h5>
        <p className="text-xs text-slate-500">Update your patient demographics and medical details.</p>
      </div>

      {/* Avatar Row */}
      <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="relative group">
          <img
            src={user02}
            alt="Carol Lam"
            className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700 shadow-xs"
          />
          <button
            type="button"
            onClick={() => toast.info("Image upload dialog trigger")}
            className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>
        <div>
          <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1">
            Carol Lam
          </h6>
          <p className="text-[11px] text-slate-400 mb-2">Patient ID: PAT-99210</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toast.info("Select a JPG, PNG or WEBP up to 2MB.")}
            className="h-7 text-xs rounded-xs"
          >
            Change Photo
          </Button>
        </div>
      </div>

      {/* Basic Demographics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-xs">First Name *</Label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Last Name *</Label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Email Address *</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Phone Number *</Label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Date of Birth</Label>
          <Input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Gender</Label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="Female" className="text-xs">Female</SelectItem>
              <SelectItem value="Male" className="text-xs">Male</SelectItem>
              <SelectItem value="Other" className="text-xs">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Medical Info */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">
          Medical Background &amp; Emergency
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs">Blood Group</Label>
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <SelectItem key={bg} value={bg} className="text-xs">
                    {bg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Allergies</Label>
            <Input
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              className="h-8 text-xs rounded-xs mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Emergency Contact</Label>
            <Input
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              className="h-8 text-xs rounded-xs mt-1"
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">
          Residential Address
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-3">
            <Label className="text-xs">Street Address</Label>
            <Textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className="text-xs rounded-xs mt-1 resize-none"
            />
          </div>
          <div>
            <Label className="text-xs">City</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-8 text-xs rounded-xs mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">State / Province</Label>
            <Input
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="h-8 text-xs rounded-xs mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Postal Code</Label>
            <Input
              defaultValue="97477"
              className="h-8 text-xs rounded-xs mt-1"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button
          type="submit"
          className="h-8 text-xs font-semibold rounded-xs bg-primary text-white"
        >
          <Save className="w-3.5 h-3.5 mr-1" /> Save Changes
        </Button>
      </div>
    </form>
  );
};
