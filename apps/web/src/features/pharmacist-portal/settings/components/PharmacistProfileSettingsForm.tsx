/**
 * @file PharmacistProfileSettingsForm.tsx
 * @description Pharmacist personal & professional profile settings wired to PostgreSQL `/iam/me`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistProfileSettingsForm
 */

import React, { useMemo } from "react";
import { Button, Input, Label, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

const EMPTY_PHARMACIST_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  licenseNumber: "",
  department: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
};

export const PharmacistProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const baseFormData = useMemo(() => {
    if (!me) return EMPTY_PHARMACIST_PROFILE;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    return {
      firstName: me.firstName || parts[0] || "",
      lastName: me.lastName || parts.slice(1).join(" ") || "",
      email: me.email || "",
      phone: String(meta.phone || ""),
      licenseNumber: String(meta.licenseNumber || meta.licenseId || ""),
      department: String(meta.department || ""),
      address: String(meta.address || meta.addressLine1 || ""),
      city: String(meta.city || ""),
      state: String(meta.state || ""),
      country: String(meta.country || ""),
      postalCode: String(meta.postalCode || meta.pincode || ""),
    };
  }, [me]);

  const [formData, setFormData] = useServerDraft(baseFormData, me);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        fullName: `${formData.firstName} ${formData.lastName}`.trim(),
        metadata: {
          phone: formData.phone,
          licenseNumber: formData.licenseNumber,
          department: formData.department,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          postalCode: formData.postalCode,
        },
      });
      toast.success("Pharmacist profile saved");
    } catch {
      toast.error("Failed to save pharmacist profile");
    }
  };

  const initials = `${formData.firstName[0] || ""}${formData.lastName[0] || ""}`.toUpperCase() || "RX";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Basic Information
      </h2>

      <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border-2 border-primary/20">
          {initials}
        </div>
        <div>
          <p className="font-semibold text-foreground">{`${formData.firstName} ${formData.lastName}`.trim() || "Pharmacist"}</p>
          <p className="text-[11px] text-slate-500">{formData.department || "Clinical Pharmacy"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div><Label>First Name *</Label><Input name="firstName" value={formData.firstName} onChange={handleChange} required className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Last Name *</Label><Input name="lastName" value={formData.lastName} onChange={handleChange} required className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Email Address *</Label><Input name="email" type="email" value={formData.email} readOnly className="h-8 text-xs rounded-xs mt-1 bg-slate-50 dark:bg-slate-800" /></div>
        <div><Label>Phone *</Label><Input name="phone" value={formData.phone} onChange={handleChange} required className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Pharmacy License #</Label><Input name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Department</Label><Input name="department" value={formData.department} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Address</Label><Input name="address" value={formData.address} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>City</Label><Input name="city" value={formData.city} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>State</Label><Input name="state" value={formData.state} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
        <div><Label>Country</Label><Input name="country" value={formData.country} onChange={handleChange} className="h-8 text-xs rounded-xs mt-1" /></div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={updateProfile.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
          {updateProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
