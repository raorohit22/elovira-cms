/**
 * @file ProfileForm.tsx
 * @description Comprehensive profile management form matching profile.html.
 *
 * Implements:
 * - Profile image upload preview with overlay camera trigger
 * - Personal Information (First Name, Last Name, Email, Phone Number)
 * - Address Information (Address Line 1 & 2, Country, State, City, Pincode)
 * - Change Password fields with visibility toggle
 * - Downward-anchored Select dropdowns (position="popper" side="bottom" sideOffset={4})
 * - Standardized design tokens: rounded-xs card/inputs, rounded-sm buttons, shadow-xs
 *
 * @module features/profile/components/ProfileForm
 */

import React, { useState, useRef } from "react";
import { Camera, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Card,
  CardContent,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import {
  useGeographicCountries,
  useGeographicStates,
  useGeographicCities,
} from "@/lib/hooks/use-geographic";
import type { UserProfile, PasswordChangeData } from "../types/profile";

export interface ProfileFormProps {
  initialProfile: UserProfile;
  isSaving?: boolean;
  onSave: (profile: UserProfile, passwordData?: PasswordChangeData) => Promise<void> | void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  initialProfile,
  isSaving = false,
  onSave,
}) => {
  const [profile, setProfile, resetProfile] = useServerDraft<UserProfile>(
    initialProfile,
    initialProfile,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: countriesData = [] } = useGeographicCountries();
  const { data: statesData = [] } = useGeographicStates();
  const { data: citiesData = [] } = useGeographicCities();

  const countryOptions = Array.from(
    new Set([
      ...countriesData.map((c) => c.name),
      ...(profile.country ? [profile.country] : []),
    ]),
  );
  const selectedCountry = countriesData.find((c) => c.name === profile.country);
  const stateOptions = Array.from(
    new Set([
      ...statesData
        .filter((s) => !selectedCountry || s.countryCode === selectedCountry.code)
        .map((s) => s.name),
      ...(profile.state ? [profile.state] : []),
    ]),
  );
  const cityOptions = Array.from(
    new Set([
      ...citiesData
        .filter((c) => !profile.state || c.stateName === profile.state)
        .map((c) => c.name),
      ...(profile.city ? [profile.city] : []),
    ]),
  );

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback state
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfile((prev) => ({ ...prev, avatar: url }));
    }
  };

  const handleFieldChange = (field: keyof UserProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (newPassword || confirmPassword || currentPassword) {
      if (newPassword !== confirmPassword) {
        setPasswordError("New Password and Confirm Password do not match.");
        return;
      }
      if (!currentPassword) {
        setPasswordError("Please enter your current password to change password.");
        return;
      }
    }

    const passwordPayload =
      newPassword && currentPassword
        ? { currentPassword, newPassword, confirmPassword }
        : undefined;

    try {
      await onSave(profile, passwordPayload);
      setSavedSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Failed to save profile updates.");
    }
  };

  const handleCancel = () => {
    resetProfile();
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  return (
    <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {savedSuccess && (
            <Alert className="py-3 px-3 rounded-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <AlertDescription className="text-xs text-emerald-700 dark:text-emerald-400">
                Profile details updated successfully!
              </AlertDescription>
            </Alert>
          )}

          {passwordError && (
            <Alert variant="destructive" className="py-3 px-3 rounded-xs bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800">
              <AlertDescription className="text-xs text-rose-700 dark:text-rose-400">
                {passwordError}
              </AlertDescription>
            </Alert>
          )}

          {/* Section 1: Basic Information */}
          <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            {/* Profile Image Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-2">
                <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Profile Image <span className="text-rose-500">*</span>
                </Label>
              </div>
              <div className="md:col-span-10">
                <div className="relative inline-block group">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt="Profile Avatar"
                      className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700 shadow-xs"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-primary/10 text-primary font-semibold text-lg flex items-center justify-center border-2 border-slate-200 dark:border-slate-700 shadow-xs">
                      {`${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "U"}
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 h-full w-full p-0 rounded-full bg-slate-900/40 hover:bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white hover:text-white cursor-pointer"
                    title="Upload new image"
                  >
                    <Camera className="w-5 h-5" />
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* First Name & Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    First Name <span className="text-rose-500">*</span>
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    required
                    value={profile.firstName}
                    onChange={(e) => handleFieldChange("firstName", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Last Name <span className="text-rose-500">*</span>
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    required
                    value={profile.lastName}
                    onChange={(e) => handleFieldChange("lastName", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>
            </div>

            {/* Email & Phone Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Email <span className="text-rose-500">*</span>
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    required
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleFieldChange("email", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Phone Number <span className="text-rose-500">*</span>
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    required
                    value={profile.phone}
                    onChange={(e) => handleFieldChange("phone", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Address Information */}
          <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <h5 className="text-sm font-bold text-slate-900 dark:text-white">
              Address Information
            </h5>

            {/* Address Line 1 & Line 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Address Line 1
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    value={profile.addressLine1}
                    onChange={(e) => handleFieldChange("addressLine1", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Address Line 2
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    value={profile.addressLine2}
                    onChange={(e) => handleFieldChange("addressLine2", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>
            </div>

            {/* Country & State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Country
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Select
                    value={profile.country}
                    onValueChange={(val) => handleFieldChange("country", val)}
                  >
                    <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      side="bottom"
                      sideOffset={4}
                      className="text-xs rounded-xs"
                    >
                      {countryOptions.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    State
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Select
                    value={profile.state}
                    onValueChange={(val) => handleFieldChange("state", val)}
                  >
                    <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                      <SelectValue placeholder="Select State" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      side="bottom"
                      sideOffset={4}
                      className="text-xs rounded-xs"
                    >
                      {stateOptions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* City & Pincode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    City
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Select
                    value={profile.city}
                    onValueChange={(val) => handleFieldChange("city", val)}
                  >
                    <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                      <SelectValue placeholder="Select City" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      side="bottom"
                      sideOffset={4}
                      className="text-xs rounded-xs"
                    >
                      {cityOptions.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-4">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Pincode
                  </Label>
                </div>
                <div className="sm:col-span-8">
                  <Input
                    value={profile.pincode}
                    onChange={(e) => handleFieldChange("pincode", e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Change Password */}
          <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <h5 className="text-sm font-bold text-slate-900 dark:text-white">
              Change Password
            </h5>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Current Password */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Current Password
                  </Label>
                </div>
                <div className="sm:col-span-7 relative">
                  <Input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs pr-8"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              {/* New Password */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    New Password
                  </Label>
                </div>
                <div className="sm:col-span-7 relative">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs pr-8"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Confirm Password
                  </Label>
                </div>
                <div className="sm:col-span-7 relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs pr-8"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              className="text-xs h-8 px-4 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
