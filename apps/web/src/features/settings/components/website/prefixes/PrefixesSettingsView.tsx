/**
 * @file PrefixesSettingsView.tsx
 * @description Entity identifier prefixes persisted via `/settings/website.prefixes`.
 *
 * @module features/settings/components/website/prefixes/PrefixesSettingsView
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button, Input, Label } from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_PREFIXES_CONFIG } from "../../../constants/settings-defaults";
import type { PrefixesConfig } from "../../../types/settings";

const PREFIX_FIELDS: Array<{ key: keyof PrefixesConfig; label: string; placeholder: string }> = [
  { key: "doctor", label: "Doctor", placeholder: "DOC -" },
  { key: "patient", label: "Patient", placeholder: "MRN -" },
  { key: "appointment", label: "Appointment", placeholder: "APT -" },
  { key: "staff", label: "Staff", placeholder: "STF -" },
  { key: "invoice", label: "Invoice", placeholder: "INV -" },
  { key: "bill", label: "Bill", placeholder: "BIL -" },
  { key: "prescription", label: "Prescription", placeholder: "RX -" },
  { key: "payment", label: "Payment", placeholder: "PMT -" },
];

export const PrefixesSettingsView: React.FC = () => {
  const { data: savedPrefixes, isLoading, isSaving, save } = useTenantSetting<PrefixesConfig>(
    "website.prefixes",
    EMPTY_PREFIXES_CONFIG,
  );
  const [prefixes, setPrefixes] = useState<PrefixesConfig>(EMPTY_PREFIXES_CONFIG);

  useEffect(() => {
    if (savedPrefixes) setPrefixes({ ...EMPTY_PREFIXES_CONFIG, ...savedPrefixes });
  }, [savedPrefixes]);

  const handleUpdate = (field: keyof PrefixesConfig, val: string) => {
    setPrefixes((prev) => ({ ...prev, [field]: val }));
  };

  const handleCancel = () => setPrefixes({ ...EMPTY_PREFIXES_CONFIG, ...savedPrefixes });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(prefixes);
      toast.success("Record prefixes saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save prefixes");
    }
  };

  if (isLoading && !savedPrefixes.doctor && !savedPrefixes.patient) {
    return <p className="text-xs text-slate-500 py-4">Loading record numbering prefixes...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Queue Token Display &amp; Announcement Settings
          </p>
          <p className="text-xs text-slate-500">
            Configure patient queue tokens, kiosk voice calls, and display board prefixes
          </p>
        </div>
        <Link to="/queue-token-prefix-settings">
          <Button type="button" variant="outline" size="sm" className="text-xs h-8 px-3 rounded-sm gap-1">
            Configure Queue Tokens <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        {PREFIX_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{field.label}</Label>
            <div className="flex items-center">
              <span className="inline-flex items-center px-3 h-9 rounded-l-xs border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 font-mono">
                {prefixes[field.key] || "—"}
              </span>
              <Input
                type="text"
                value={prefixes[field.key]}
                onChange={(e) => handleUpdate(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="h-9 text-xs rounded-l-none rounded-r-xs font-mono"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="text-xs h-8 px-4 rounded-sm">
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
