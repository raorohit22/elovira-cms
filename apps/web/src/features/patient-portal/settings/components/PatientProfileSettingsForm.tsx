/**
 * @file PatientProfileSettingsForm.tsx
 * @description Patient profile settings wired cleanly to `/iam/me` PostgreSQL profile API.
 *
 * @module features/patient-portal/settings/components/PatientProfileSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@elovira/ui";
import { toast } from "sonner";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

export const PatientProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Female");
  const [bloodGroup, setBloodGroup] = useState("A+");
  const [allergies, setAllergies] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  useEffect(() => {
    if (!me) return;
    const parts = (me.fullName || "").split(/\s+/);
    const meta = me.profile || {};
    setFirstName(me.firstName || parts[0] || "");
    setLastName(me.lastName || parts.slice(1).join(" ") || "");
    setEmail(me.email || "");
    setPhone(String(meta.phone || ""));
    setDob(String(meta.dob || ""));
    setGender(String(meta.gender || "Female"));
    setBloodGroup(String(meta.bloodGroup || "A+"));
    setAllergies(String(meta.allergies || ""));
    setAddress(String(meta.address || ""));
    setCity(String(meta.city || ""));
    setState(String(meta.state || ""));
    setPostalCode(String(meta.postalCode || ""));
    setEmergencyContact(String(meta.emergencyContact || ""));
  }, [me]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(
      {
        firstName,
        lastName,
        metadata: { phone, dob, gender, bloodGroup, allergies, address, city, state, postalCode, emergencyContact },
      },
      {
        onSuccess: () => toast.success("Patient profile saved to database"),
        onError: () => toast.error("Failed to save patient profile"),
      },
    );
  };

  const fullName = `${firstName} ${lastName}`.trim() || me?.fullName || "Patient";
  const initials = fullName.split(/\s+/).map((p) => p[0] || "").join("").slice(0, 2).toUpperCase() || "PT";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Personal Information</h5>
        <p className="text-xs text-slate-500">Update your patient demographics and emergency contacts.</p>
      </div>

      <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <Avatar className="w-16 h-16 border-2 border-slate-200 dark:border-slate-700">
          {me?.profile?.avatar ? <AvatarImage src={String(me.profile.avatar)} alt={fullName} /> : null}
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1">{fullName}</h6>
          <p className="text-[11px] text-slate-400 mb-0">MRN: {me?.patientMrn || me?.patientId || "Unlinked"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-xs">First Name *</Label>
          <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="h-8 text-xs rounded-xs mt-1" />
        </div>
        <div>
          <Label className="text-xs">Last Name *</Label>
          <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required className="h-8 text-xs rounded-xs mt-1" />
        </div>
        <div>
          <Label className="text-xs">Email Address *</Label>
          <Input type="email" value={email} readOnly className="h-8 text-xs rounded-xs mt-1 bg-slate-50 dark:bg-slate-800" />
        </div>
        <div>
          <Label className="text-xs">Phone Number *</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} required className="h-8 text-xs rounded-xs mt-1" />
        </div>
        <div>
          <Label className="text-xs">Date of Birth</Label>
          <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
        </div>
        <div>
          <Label className="text-xs">Gender</Label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="h-8 text-xs rounded-xs mt-1"><SelectValue /></SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="Female" className="text-xs">Female</SelectItem>
              <SelectItem value="Male" className="text-xs">Male</SelectItem>
              <SelectItem value="Other" className="text-xs">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">Medical Background &amp; Emergency</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs">Blood Group</Label>
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger className="h-8 text-xs rounded-xs mt-1"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <SelectItem key={bg} value={bg} className="text-xs">{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Known Allergies</Label>
            <Input value={allergies} onChange={(e) => setAllergies(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Emergency Contact</Label>
            <Input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">Residential Address</h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-3">
            <Label className="text-xs">Street Address</Label>
            <Textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="text-xs rounded-xs mt-1 resize-none" />
          </div>
          <div>
            <Label className="text-xs">City</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
          </div>
          <div>
            <Label className="text-xs">State / Province</Label>
            <Input value={state} onChange={(e) => setState(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
          </div>
          <div>
            <Label className="text-xs">Postal Code</Label>
            <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="h-8 text-xs rounded-xs mt-1" />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="submit" disabled={updateProfile.isPending} className="h-8 text-xs font-semibold rounded-xs bg-primary text-white">
          <Save className="w-3.5 h-3.5 mr-1" /> {updateProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
