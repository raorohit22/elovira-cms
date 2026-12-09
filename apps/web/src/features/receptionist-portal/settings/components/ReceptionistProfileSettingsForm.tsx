/**
 * @file ReceptionistProfileSettingsForm.tsx
 * @description Receptionist Profile Settings wired to PostgreSQL `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistProfileSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

export const ReceptionistProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    if (!me) return;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    setFirstName(me.firstName || parts[0] || "");
    setLastName(me.lastName || parts.slice(1).join(" ") || "");
    setEmail(me.email || "");
    setPhone(String(meta.phone || ""));
    setAddress1(String(meta.addressLine1 || meta.address || ""));
    setAddress2(String(meta.addressLine2 || ""));
    setCountry(String(meta.country || ""));
    setState(String(meta.state || ""));
    setCity(String(meta.city || ""));
    setPincode(String(meta.pincode || meta.postalCode || ""));
  }, [me]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        metadata: { phone, addressLine1: address1, addressLine2: address2, country, state, city, pincode },
      });
      toast.success("Profile settings updated");
    } catch {
      toast.error("Failed to save profile settings");
    }
  };

  const initials = `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "FD";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Basic Information</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Update your front-desk profile details and contact address.</p>
      </div>

      <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
        <div className="h-16 w-16 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border-2 border-primary/20">
          {initials}
        </div>
        <div>
          <p className="text-xs font-semibold">{`${firstName} ${lastName}`.trim() || "Front Desk Coordinator"}</p>
          <p className="text-[11px] text-muted-foreground">{email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="text-xs font-semibold block mb-1.5">First Name *</label><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-9 text-xs rounded-xs" required /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Last Name *</label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-9 text-xs rounded-xs" required /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Email *</label><Input type="email" value={email} readOnly className="h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-800" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Phone *</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9 text-xs rounded-xs" required /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Address Line 1</label><Input value={address1} onChange={(e) => setAddress1(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Address Line 2</label><Input value={address2} onChange={(e) => setAddress2(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">City</label><Input value={city} onChange={(e) => setCity(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">State</label><Input value={state} onChange={(e) => setState(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Country</label><Input value={country} onChange={(e) => setCountry(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
        <div><label className="text-xs font-semibold block mb-1.5">Pincode</label><Input value={pincode} onChange={(e) => setPincode(e.target.value)} className="h-9 text-xs rounded-xs" /></div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" size="sm" disabled={updateProfile.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
          {updateProfile.isPending ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
};
