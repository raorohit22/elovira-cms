/**
 * @file MaintenanceModeSettingsView.tsx
 * @description Maintenance mode configuration form matching maintenance-mode-settings.html.
 *
 * @module features/settings/components/website/maintenance/MaintenanceModeSettingsView
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { INITIAL_MAINTENANCE_CONFIG } from "../../../data/mock-settings-data";
import type { MaintenanceModeConfig } from "../../../types/settings";

export const MaintenanceModeSettingsView: React.FC = () => {
  const [config, setConfig] = useState<MaintenanceModeConfig>(INITIAL_MAINTENANCE_CONFIG);

  const updateField = <K extends keyof MaintenanceModeConfig>(field: K, val: MaintenanceModeConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: val }));
  };

  const handleCancel = () => {
    setConfig(INITIAL_MAINTENANCE_CONFIG);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Maintenance Mode Configuration
        </h6>

        {/* Maintenance Banner Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Image
          </Label>
          <div className="lg:col-span-9">
            <Input
              type="file"
              accept="image/*,.svg"
              className="h-9 text-xs rounded-xs file:mr-3 file:py-1 file:px-2 file:rounded-xs file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200 cursor-pointer"
            />
          </div>
        </div>

        {/* Description Text */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2">
            Description
          </Label>
          <div className="lg:col-span-9">
            <textarea
              value={config.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={4}
              placeholder="Enter message displayed to patients and non-admin users during downtime..."
              className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Enable Maintenance Mode Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Maintenance Mode Status
          </Label>
          <div className="lg:col-span-9 flex items-center gap-2">
            <Switch
              checked={config.isEnabled}
              onCheckedChange={(val) => updateField("isEnabled", val)}
              aria-label="Toggle maintenance mode"
            />
            <span className="text-xs text-slate-500">
              {config.isEnabled ? "Active (Site Offline to Public)" : "Inactive (Live to Public)"}
            </span>
          </div>
        </div>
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
