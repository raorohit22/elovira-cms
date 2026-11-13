/**
 * @file OrganizationSettingsView.tsx
 * @description Clinic organization identity, logos, and address configuration matching organization-settings.html.
 *
 * @module features/settings/components/website/organization/OrganizationSettingsView
 */

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INITIAL_ORGANIZATION_CONFIG } from "../../../data/mock-settings-data";
import type { OrganizationConfig } from "../../../types/settings";

export const OrganizationSettingsView: React.FC = () => {
  const [config, setConfig] = useState<OrganizationConfig>(INITIAL_ORGANIZATION_CONFIG);

  /** Updates single field immutably */
  const updateField = <K extends keyof OrganizationConfig>(field: K, value: OrganizationConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  /** Cancel changes */
  const handleCancel = () => {
    setConfig(INITIAL_ORGANIZATION_CONFIG);
  };

  /** Save changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Basic Organization Details */}
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Organization Details
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={config.companyName}
              onChange={(e) => updateField("companyName", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Address <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="email"
              value={config.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Phone Number <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={config.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Fax
            </Label>
            <Input
              type="text"
              value={config.fax}
              onChange={(e) => updateField("fax", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>
      </div>

      {/* Company Brand Images */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Company Images
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Main Logo */}
          <div className="flex items-center gap-3 p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
            <div className="relative w-14 h-14 rounded-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-1 overflow-hidden shrink-0 group">
              <img src="/assets/img/logo.svg" alt="Logo" className="max-h-full max-w-full object-contain" />
              <label className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">Main Logo</p>
              <span className="text-[11px] text-slate-500">Rec. size: 250 x 100 px</span>
            </div>
          </div>

          {/* Dark Mode Logo */}
          <div className="flex items-center gap-3 p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
            <div className="relative w-14 h-14 rounded-xs bg-slate-900 border border-slate-700 flex items-center justify-center p-1 overflow-hidden shrink-0 group">
              <img src="/assets/img/logo-white.svg" alt="Dark Logo" className="max-h-full max-w-full object-contain" />
              <label className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">Dark Logo</p>
              <span className="text-[11px] text-slate-500">Rec. size: 250 x 100 px</span>
            </div>
          </div>

          {/* Favicon */}
          <div className="flex items-center gap-3 p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
            <div className="relative w-14 h-14 rounded-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-1 overflow-hidden shrink-0 group">
              <img src="/assets/img/logo-small.svg" alt="Favicon" className="max-h-8 max-w-8 object-contain" />
              <label className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">Favicon</p>
              <span className="text-[11px] text-slate-500">Rec. size: 32 x 32 px</span>
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Physical Address */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Contact & Address Information
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Address Line 1
            </Label>
            <Input
              type="text"
              value={config.addressLine1}
              onChange={(e) => updateField("addressLine1", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Address Line 2
            </Label>
            <Input
              type="text"
              value={config.addressLine2}
              onChange={(e) => updateField("addressLine2", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Country
            </Label>
            <Select value={config.country} onValueChange={(val) => updateField("country", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="USA">USA</SelectItem>
                <SelectItem value="Canada">Canada</SelectItem>
                <SelectItem value="UK">United Kingdom</SelectItem>
                <SelectItem value="Germany">Germany</SelectItem>
                <SelectItem value="Australia">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              State
            </Label>
            <Input
              type="text"
              value={config.state}
              onChange={(e) => updateField("state", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              City
            </Label>
            <Input
              type="text"
              value={config.city}
              onChange={(e) => updateField("city", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Postal Code
            </Label>
            <Input
              type="text"
              value={config.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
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
