/**
 * @file PrefixesSettingsView.tsx
 * @description System prefixes configuration for standard entity identifiers matching prefixes-settings.html.
 *
 * @module features/settings/components/website/prefixes/PrefixesSettingsView
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INITIAL_PREFIXES_CONFIG } from "../../../data/mock-settings-data";
import type { PrefixesConfig } from "../../../types/settings";

export const PrefixesSettingsView: React.FC = () => {
  const [prefixes, setPrefixes] = useState<PrefixesConfig>(INITIAL_PREFIXES_CONFIG);

  /** Update a prefix field */
  const handleUpdate = (field: keyof PrefixesConfig, val: string) => {
    setPrefixes((prev) => ({ ...prev, [field]: val }));
  };

  /** Cancel changes */
  const handleCancel = () => {
    setPrefixes(INITIAL_PREFIXES_CONFIG);
  };

  /** Save changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const prefixFields: Array<{ key: keyof PrefixesConfig; label: string; placeholder: string }> = [
    { key: "doctor", label: "Doctor", placeholder: "DOC -" },
    { key: "patient", label: "Patient", placeholder: "PNT -" },
    { key: "appointment", label: "Appointment", placeholder: "APT -" },
    { key: "staff", label: "Staff", placeholder: "STF -" },
    { key: "invoice", label: "Invoice", placeholder: "INV -" },
    { key: "bill", label: "Bill", placeholder: "BIL -" },
    { key: "prescription", label: "Prescription", placeholder: "RX -" },
    { key: "payment", label: "Payment", placeholder: "PMT -" },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Link to Queue Token Prefix Settings */}
      <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Queue Token Display & Announcement Settings
          </p>
          <p className="text-xs text-slate-500">
            Configure patient queue tokens, kiosk voice calls, and display board prefixes
          </p>
        </div>
        <Link to="/queue-token-prefix-settings">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-8 px-3 rounded-sm gap-1 border-slate-200 dark:border-slate-800"
          >
            Configure Queue Tokens
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* Standard System Prefix Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        {prefixFields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {field.label}
            </Label>
            <div className="flex items-center">
              <span className="inline-flex items-center px-3 h-9 rounded-l-xs border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 font-mono">
                {prefixes[field.key]}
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

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
