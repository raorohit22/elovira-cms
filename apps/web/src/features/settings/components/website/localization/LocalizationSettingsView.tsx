/**
 * @file LocalizationSettingsView.tsx
 * @description Clinic regional settings, timezones, date formatting, and currency configuration matching localization-settings.html.
 *
 * @module features/settings/components/website/localization/LocalizationSettingsView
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
import { INITIAL_LOCALIZATION_CONFIG } from "../../../data/mock-settings-data";
import type { LocalizationConfig } from "../../../types/settings";

export const LocalizationSettingsView: React.FC = () => {
  const [config, setConfig] = useState<LocalizationConfig>(INITIAL_LOCALIZATION_CONFIG);

  /** Updates single field immutably */
  const updateField = <K extends keyof LocalizationConfig>(field: K, value: LocalizationConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  /** Cancel changes */
  const handleCancel = () => {
    setConfig(INITIAL_LOCALIZATION_CONFIG);
  };

  /** Save changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Localization Details */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Basic Settings
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Timezone */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Timezone
            </Label>
            <Select value={config.timezone} onValueChange={(val) => updateField("timezone", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="(+5:30) GMT">(+5:30) GMT - India Standard Time</SelectItem>
                <SelectItem value="(GMT -10:00) Hawaii">(GMT -10:00) Hawaii</SelectItem>
                <SelectItem value="(GMT -9:00) Alaska">(GMT -9:00) Alaska</SelectItem>
                <SelectItem value="(GMT -8:00) Pacific Time, Canada">(GMT -8:00) Pacific Time</SelectItem>
                <SelectItem value="(GMT -5:00) Eastern Time, US">(GMT -5:00) Eastern Time</SelectItem>
                <SelectItem value="(GMT +0:00) London, Lisbon">(GMT +0:00) London</SelectItem>
                <SelectItem value="(GMT +1:00) Berlin, Paris">(GMT +1:00) Central European</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Start Week On */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Start Week On
            </Label>
            <Select value={config.startWeekOn} onValueChange={(val) => updateField("startWeekOn", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Monday">Monday</SelectItem>
                <SelectItem value="Tuesday">Tuesday</SelectItem>
                <SelectItem value="Wednesday">Wednesday</SelectItem>
                <SelectItem value="Thursday">Thursday</SelectItem>
                <SelectItem value="Friday">Friday</SelectItem>
                <SelectItem value="Saturday">Saturday</SelectItem>
                <SelectItem value="Sunday">Sunday</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Format */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date Format
            </Label>
            <Select value={config.dateFormat} onValueChange={(val) => updateField("dateFormat", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="18 Mar 2025">18 Mar 2025 (DD MMM YYYY)</SelectItem>
                <SelectItem value="Mar 18 2025">Mar 18 2025 (MMM DD YYYY)</SelectItem>
                <SelectItem value="2025 Mar 18">2025 Mar 18 (YYYY MMM DD)</SelectItem>
                <SelectItem value="18/03/2025">18/03/2025 (DD/MM/YYYY)</SelectItem>
                <SelectItem value="03/18/2025">03/18/2025 (MM/DD/YYYY)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Time Format */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Time Format
            </Label>
            <Select value={config.timeFormat} onValueChange={(val) => updateField("timeFormat", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="12 hrs">12 Hours (02:30 PM)</SelectItem>
                <SelectItem value="24 hrs">24 Hours (14:30)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Default Language */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Default Language
            </Label>
            <Select value={config.defaultLanguage} onValueChange={(val) => updateField("defaultLanguage", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Arabic">Arabic</SelectItem>
                <SelectItem value="French">French</SelectItem>
                <SelectItem value="German">German</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Language Switcher Switch */}
          <div className="flex items-center justify-between pt-6">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Language Switcher
            </Label>
            <Switch
              checked={config.languageSwitcher}
              onCheckedChange={(val) => updateField("languageSwitcher", val)}
              aria-label="Toggle language switcher in header"
            />
          </div>
        </div>
      </div>

      {/* Currency Settings */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Currency Information
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Currency
            </Label>
            <Select value={config.currency} onValueChange={(val) => updateField("currency", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="GBP">GBP - British Pound</SelectItem>
                <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                <SelectItem value="AED">AED - UAE Dirham</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Currency Symbol
            </Label>
            <Input
              type="text"
              value={config.currencySymbol}
              onChange={(e) => updateField("currencySymbol", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Currency Position
            </Label>
            <Select value={config.currencyPosition} onValueChange={(val) => updateField("currencyPosition", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Prefix">Prefix ($100)</SelectItem>
                <SelectItem value="Suffix">Suffix (100$)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Decimal Separator
            </Label>
            <Select value={config.decimalSeparator} onValueChange={(val) => updateField("decimalSeparator", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value=".">Dot (.)</SelectItem>
                <SelectItem value=",">Comma (,)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Thousand Separator
            </Label>
            <Select value={config.thousandSeparator} onValueChange={(val) => updateField("thousandSeparator", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value=",">Comma (,)</SelectItem>
                <SelectItem value=".">Dot (.)</SelectItem>
                <SelectItem value="Space">Space ( )</SelectItem>
              </SelectContent>
            </Select>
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
