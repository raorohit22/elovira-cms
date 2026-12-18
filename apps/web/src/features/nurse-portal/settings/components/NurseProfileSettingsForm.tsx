/**
 * @file NurseProfileSettingsForm.tsx
 * @description Nurse profile settings wired to PostgreSQL `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NurseProfileSettingsForm
 */

import React, { useMemo } from "react";
import { Button, Input, toast, Label } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

const EMPTY_NURSE_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  licenseNumber: "",
};

export const NurseProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const baseProfile = useMemo(() => {
    if (!me) return EMPTY_NURSE_PROFILE;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    return {
      firstName: me.firstName || parts[0] || "",
      lastName: me.lastName || parts.slice(1).join(" ") || "",
      email: me.email || "",
      phone: String(meta.phone || ""),
      department: String(meta.department || ""),
      licenseNumber: String(meta.licenseNumber || meta.licenseId || ""),
    };
  }, [me]);

  const [form, setForm] = useServerDraft(baseProfile, me);
  const { firstName, lastName, email, phone, department, licenseNumber } = form;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        metadata: { phone, department, licenseNumber },
      });
      toast.success("Nurse profile saved");
    } catch {
      toast.error("Failed to update nurse profile");
    }
  };

  const fullName = `${firstName} ${lastName}`.trim() || "Registered Nurse";
  const initials = `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "RN";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Basic Information</h2>
        <p className="text-xs text-muted-foreground">
          Update your personal nursing profile, department, and registration
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border-2 border-primary/20">
          {initials}
        </div>
        <div>
          <h4 className="text-xs font-semibold text-foreground">{fullName}</h4>
          <p className="text-[11px] text-muted-foreground">
            Registered Nurse {department ? `· ${department}` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">
            First Name <span className="text-destructive">*</span>
          </Label>
          <Input value={firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} className="h-8 text-xs rounded-xs" required />
        </div>
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">
            Last Name <span className="text-destructive">*</span>
          </Label>
          <Input value={lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} className="h-8 text-xs rounded-xs" required />
        </div>
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">
            Email Address <span className="text-destructive">*</span>
          </Label>
          <Input type="email" value={email} readOnly className="h-8 text-xs rounded-xs bg-slate-50 dark:bg-slate-800" required />
        </div>
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">
            Contact Number <span className="text-destructive">*</span>
          </Label>
          <Input value={phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="h-8 text-xs rounded-xs" required />
        </div>
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">Assigned Ward / Department</Label>
          <Input value={department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} className="h-8 text-xs rounded-xs" />
        </div>
        <div>
          <Label className="text-xs font-semibold text-foreground mb-1 block">Nursing License ID</Label>
          <Input value={licenseNumber} onChange={(e) => setForm((p) => ({ ...p, licenseNumber: e.target.value }))} className="h-8 text-xs rounded-xs" />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button type="submit" size="sm" disabled={updateProfile.isPending} className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95">
          {updateProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
