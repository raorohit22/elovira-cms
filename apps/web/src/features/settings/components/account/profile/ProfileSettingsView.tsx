/**
 * @file ProfileSettingsView.tsx
 * @description User profile and address information configuration matching profile-settings.html.
 *
 * Supports:
 * - Avatar preview and interactive file replacement
 * - Basic contact details (First Name, Last Name, Email, Phone Number)
 * - Address information (Address 1, Address 2, Country, State, City, Pincode)
 * - Enterprise form feedback and cancel/save lifecycle
 *
 * @module features/settings/components/account/profile/ProfileSettingsView
 */

import React, { useState, useRef } from "react";
import { Camera, Check } from "lucide-react";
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
import { INITIAL_PROFILE_CONFIG } from "../../../data/mock-settings-data";
import type { ProfileConfig } from "../../../types/settings";

export const ProfileSettingsView: React.FC = () => {
  const [config, setConfig] = useState<ProfileConfig>(INITIAL_PROFILE_CONFIG);
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Updates single field immutably */
  const updateField = <K extends keyof ProfileConfig>(field: K, value: ProfileConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  /** Handles image file upload selection */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      updateField("avatar", imageUrl);
    }
  };

  /** Cancel changes back to initial state */
  const handleCancel = () => {
    setConfig(INITIAL_PROFILE_CONFIG);
    setIsSaved(false);
  };

  /** Save profile changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Basic Information Section */}
      <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Basic Information
        </h6>

        {/* Profile Image Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300 sm:w-36">
            Profile Image <span className="text-rose-500">*</span>
          </Label>
          <div className="relative group w-20 h-20 rounded-full overflow-hidden border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
            <img
              src={config.avatar}
              alt="Profile Avatar"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload profile image"
              className="absolute inset-0 bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
            >
              <Camera className="w-5 h-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>
        </div>

        {/* First & Last Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              First Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={config.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Last Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={config.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="email"
              value={config.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Phone Number <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="tel"
              value={config.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>
        </div>
      </div>

      {/* Address Information Section */}
      <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Address Information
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
            <Select
              value={config.country}
              onValueChange={(val) => updateField("country", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USA">USA</SelectItem>
                <SelectItem value="Canada">Canada</SelectItem>
                <SelectItem value="UK">UK</SelectItem>
                <SelectItem value="Germany">Germany</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              State
            </Label>
            <Select
              value={config.state}
              onValueChange={(val) => updateField("state", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="California">California</SelectItem>
                <SelectItem value="Ontario">Ontario</SelectItem>
                <SelectItem value="England">England</SelectItem>
                <SelectItem value="Bavaria">Bavaria</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              City
            </Label>
            <Select
              value={config.city}
              onValueChange={(val) => updateField("city", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Los Angeles">Los Angeles</SelectItem>
                <SelectItem value="Toronto">Toronto</SelectItem>
                <SelectItem value="London">London</SelectItem>
                <SelectItem value="Munich">Munich</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Pincode
            </Label>
            <Input
              type="text"
              value={config.pincode}
              onChange={(e) => updateField("pincode", e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>
      </div>

      {/* Form Action Controls */}
      <div className="flex items-center justify-between pt-2">
        {isSaved ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-4 h-4" /> Changes saved successfully!
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary text-white">
            Save Changes
          </Button>
        </div>
      </div>
    </form>
  );
};
