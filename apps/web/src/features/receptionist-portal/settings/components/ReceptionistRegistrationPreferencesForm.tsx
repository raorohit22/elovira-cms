/**
 * @file ReceptionistRegistrationPreferencesForm.tsx
 * @description Patient Registration Preferences wired cleanly to `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistRegistrationPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  defaultIdType: "national_id",
  requireEmergencyContact: true,
  requireInsurance: false,
  autoGenerateId: true,
  duplicateCheck: true,
  sendWelcomeNotice: true,
  mandatoryBloodGroup: false,
};

export const ReceptionistRegistrationPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("receptionistRegistrationPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Registration preferences saved");
    } catch {
      toast.error("Failed to save registration preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Patient Registration Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Define intake requirements, verification flags, and MRN numbering.</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Default ID Proof Type</label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.defaultIdType} onValueChange={(defaultIdType) => setForm((p) => ({ ...p, defaultIdType }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="national_id">National Identity Card</SelectItem>
                <SelectItem value="passport">Passport</SelectItem>
                <SelectItem value="driving_license">Driver&apos;s License</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Require Emergency Contact</span><Switch checked={Boolean(form.requireEmergencyContact)} onCheckedChange={(requireEmergencyContact) => setForm((p) => ({ ...p, requireEmergencyContact }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Require Insurance Policy Info</span><Switch checked={Boolean(form.requireInsurance)} onCheckedChange={(requireInsurance) => setForm((p) => ({ ...p, requireInsurance }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Auto-Generate Patient MRN</span><Switch checked={Boolean(form.autoGenerateId)} onCheckedChange={(autoGenerateId) => setForm((p) => ({ ...p, autoGenerateId }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Enable Duplicate Patient Check</span><Switch checked={Boolean(form.duplicateCheck)} onCheckedChange={(duplicateCheck) => setForm((p) => ({ ...p, duplicateCheck }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Send Welcome Notice on Registration</span><Switch checked={Boolean(form.sendWelcomeNotice)} onCheckedChange={(sendWelcomeNotice) => setForm((p) => ({ ...p, sendWelcomeNotice }))} /></div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
