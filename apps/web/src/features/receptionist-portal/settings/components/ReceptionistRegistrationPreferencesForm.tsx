/**
 * @file ReceptionistRegistrationPreferencesForm.tsx
 * @description Patient Registration Preferences form matching receptionist-registration-preferences.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistRegistrationPreferencesForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistRegistrationPreferencesForm: React.FC = () => {
  const [defaultIdType, setDefaultIdType] = useState("national_id");
  const [requireEmergencyContact, setRequireEmergencyContact] = useState(true);
  const [requireInsurance, setRequireInsurance] = useState(false);
  const [autoGenerateId, setAutoGenerateId] = useState(true);
  const [duplicateCheck, setDuplicateCheck] = useState(true);
  const [sendWelcomeNotice, setSendWelcomeNotice] = useState(true);
  const [mandatoryBloodGroup, setMandatoryBloodGroup] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Patient registration preferences updated successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Patient Registration Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Define intake requirements, verification mandatory flags, and automated numbering.
        </p>
      </div>

      <div className="space-y-5">
        {/* Default ID Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Default ID Proof Type
            </label>
            <span className="text-[11px] text-muted-foreground">
              Primary identification document preselected for intake
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={defaultIdType} onValueChange={setDefaultIdType}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select ID Type" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="national_id">National Identity Card</SelectItem>
                <SelectItem value="passport">Passport</SelectItem>
                <SelectItem value="driving_license">Driver's License</SelectItem>
                <SelectItem value="ssn">Social Security Number</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Require Emergency Contact</p>
              <p className="text-[11px] text-muted-foreground">
                Make emergency contact name and phone number mandatory on new registration
              </p>
            </div>
            <Switch
              checked={requireEmergencyContact}
              onCheckedChange={setRequireEmergencyContact}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Require Insurance Details</p>
              <p className="text-[11px] text-muted-foreground">
                Disallow registering patients without health policy provider numbers
              </p>
            </div>
            <Switch
              checked={requireInsurance}
              onCheckedChange={setRequireInsurance}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Auto-Generate Patient ID</p>
              <p className="text-[11px] text-muted-foreground">
                Automatically allocate incremental MRN numbers (e.g., #PT-0084)
              </p>
            </div>
            <Switch
              checked={autoGenerateId}
              onCheckedChange={setAutoGenerateId}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Duplicate Patient Check</p>
              <p className="text-[11px] text-muted-foreground">
                Warn receptionist if a patient with matching name, phone, or DOB already exists
              </p>
            </div>
            <Switch
              checked={duplicateCheck}
              onCheckedChange={setDuplicateCheck}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Send Welcome Notice</p>
              <p className="text-[11px] text-muted-foreground">
                Dispatch portal credentials and hospital orientation to new patient email/SMS
              </p>
            </div>
            <Switch
              checked={sendWelcomeNotice}
              onCheckedChange={setSendWelcomeNotice}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Mandatory Blood Group</p>
              <p className="text-[11px] text-muted-foreground">
                Require selection of blood type before submitting registration
              </p>
            </div>
            <Switch
              checked={mandatoryBloodGroup}
              onCheckedChange={setMandatoryBloodGroup}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => toast.info("Settings reverted")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Preferences
        </Button>
      </div>
    </form>
  );
};
