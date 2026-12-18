/**
 * @file ReceptionistProfileSettingsForm.tsx
 * @description Receptionist Profile Settings wired to PostgreSQL `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistProfileSettingsForm
 */

import React, { useMemo } from "react";
import { Button, Input, toast, Label } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

const EMPTY_RECEPTIONIST_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  country: "",
  state: "",
  city: "",
  pincode: "",
};

export const ReceptionistProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const baseProfile = useMemo(() => {
    if (!me) return EMPTY_RECEPTIONIST_PROFILE;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    return {
      firstName: me.firstName || parts[0] || "",
      lastName: me.lastName || parts.slice(1).join(" ") || "",
      email: me.email || "",
      phone: String(meta.phone || ""),
      address1: String(meta.addressLine1 || meta.address || ""),
      address2: String(meta.addressLine2 || ""),
      country: String(meta.country || ""),
      state: String(meta.state || ""),
      city: String(meta.city || ""),
      pincode: String(meta.pincode || meta.postalCode || ""),
    };
  }, [me]);

  const [form, setForm] = useServerDraft(baseProfile, me);
  const { firstName, lastName, email, phone, address1, address2, country, state, city, pincode } = form;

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
        <div><Label className="text-xs font-semibold block mb-1.5">First Name *</Label><Input value={firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} className="h-9 text-xs rounded-xs" required /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Last Name *</Label><Input value={lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} className="h-9 text-xs rounded-xs" required /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Email *</Label><Input type="email" value={email} readOnly className="h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-800" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Phone *</Label><Input value={phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="h-9 text-xs rounded-xs" required /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Address Line 1</Label><Input value={address1} onChange={(e) => setForm((p) => ({ ...p, address1: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Address Line 2</Label><Input value={address2} onChange={(e) => setForm((p) => ({ ...p, address2: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">City</Label><Input value={city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">State</Label><Input value={state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Country</Label><Input value={country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        <div><Label className="text-xs font-semibold block mb-1.5">Pincode</Label><Input value={pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" size="sm" disabled={updateProfile.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
          {updateProfile.isPending ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
};
