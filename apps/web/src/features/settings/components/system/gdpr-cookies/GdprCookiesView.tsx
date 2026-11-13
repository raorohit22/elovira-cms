/**
 * @file GdprCookiesView.tsx
 * @description GDPR cookies configuration form matching gdpr-cookies-settings.html.
 * Provides settings for cookie consent banner including position, button texts, and content.
 *
 * @module features/settings/components/system/gdpr-cookies/GdprCookiesView
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INITIAL_GDPR_COOKIES_CONFIG } from "../../../data/mock-settings-data";
import type { GdprCookiesConfig } from "../../../types/settings";

export const GdprCookiesView: React.FC = () => {
  const [config, setConfig] = useState<GdprCookiesConfig>(INITIAL_GDPR_COOKIES_CONFIG);

  /** Update a single config field immutably */
  const updateField = <K extends keyof GdprCookiesConfig>(
    field: K,
    value: GdprCookiesConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  /** Handle cancel - reset to initial values */
  const handleCancel = () => {
    setConfig(INITIAL_GDPR_COOKIES_CONFIG);
  };

  /** Handle save */
  const handleSave = () => {
    // In a real application, this would persist configuration via API
  };

  return (
    <div className="space-y-6">
      {/* Form fields in label-value row layout matching the HTML template */}
      <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        {/* Cookies Position */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cookies Position
          </Label>
          <div className="lg:col-span-5">
            <Select
              value={config.cookiesPosition}
              onValueChange={(val) => updateField("cookiesPosition", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Select">Select</SelectItem>
                <SelectItem value="Top">Top</SelectItem>
                <SelectItem value="Bottom">Bottom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Agree Button Text */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Agree Button Text
          </Label>
          <div className="lg:col-span-5">
            <Input
              type="text"
              value={config.agreeButtonText}
              onChange={(e) => updateField("agreeButtonText", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>

        {/* Decline Button Text */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Decline Button Text
          </Label>
          <div className="lg:col-span-5">
            <Input
              type="text"
              value={config.declineButtonText}
              onChange={(e) => updateField("declineButtonText", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>

        {/* Show Decline Button */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Show Decline Button
          </Label>
          <div className="lg:col-span-8">
            <Switch
              checked={config.showDeclineButton}
              onCheckedChange={(checked) => updateField("showDeclineButton", checked)}
            />
          </div>
        </div>

        {/* Links for Cookies Page */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Links for Cookies Page
          </Label>
          <div className="lg:col-span-8">
            <Input
              type="text"
              value={config.linksForCookiesPage}
              onChange={(e) => updateField("linksForCookiesPage", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>

        {/* Cookies Content Text */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-2">
          <Label className="lg:col-span-4 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2">
            Cookies Content Text
          </Label>
          <div className="lg:col-span-8">
            <textarea
              value={config.cookiesContentText}
              onChange={(e) => updateField("cookiesContentText", e.target.value)}
              rows={4}
              className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Action buttons */}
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
          type="button"
          size="sm"
          onClick={handleSave}
          className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
};
