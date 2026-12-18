/**
 * @file ProfileSettingsView.tsx
 * @description User account profile editor wired to `/iam/me` and live geographic hierarchy endpoints.
 *
 * @module features/settings/components/account/profile/ProfileSettingsView
 */

import React, { useMemo, useState } from "react";
import { Check, Upload, User as UserIcon } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@elovira/ui";
import {
  useGeographicCities,
  useGeographicCountries,
  useGeographicStates,
} from "@/lib/hooks/use-geographic";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";
import type { ProfileConfig } from "../../../types/settings";

const EMPTY_PROFILE: ProfileConfig = {
  avatar: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  country: "",
  state: "",
  city: "",
  pincode: "",
};

function profileFromUser(me: ReturnType<typeof useMyProfile>["data"]): ProfileConfig {
  if (!me) return EMPTY_PROFILE;
  const meta = (me.profile ?? {}) as Record<string, unknown>;
  const nameParts = (me.fullName || "").trim().split(/\s+/);
  return {
    avatar: typeof meta.avatar === "string" ? meta.avatar : "",
    firstName: me.firstName || nameParts[0] || "",
    lastName: me.lastName || nameParts.slice(1).join(" ") || "",
    email: me.email || "",
    phone: typeof meta.phone === "string" ? meta.phone : "",
    addressLine1: typeof meta.addressLine1 === "string" ? meta.addressLine1 : "",
    addressLine2: typeof meta.addressLine2 === "string" ? meta.addressLine2 : "",
    country: typeof meta.country === "string" ? meta.country : "",
    state: typeof meta.state === "string" ? meta.state : "",
    city: typeof meta.city === "string" ? meta.city : "",
    pincode: typeof meta.pincode === "string" ? meta.pincode : "",
  };
}

export const ProfileSettingsView: React.FC = () => {
  const { data: me, isLoading } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const { data: countries = [] } = useGeographicCountries();
  const { data: states = [] } = useGeographicStates();
  const { data: cities = [] } = useGeographicCities();

  const baseConfig = useMemo(() => profileFromUser(me), [me]);
  const [config, setConfig] = useServerDraft(baseConfig, me);
  const [isSaved, setIsSaved] = useState(false);

  const updateField = <K extends keyof ProfileConfig>(field: K, value: ProfileConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const selectedCountry = useMemo(
    () => countries.find((c) => c.name === config.country || c.code === config.country),
    [countries, config.country],
  );

  const availableStates = useMemo(() => {
    if (!selectedCountry) return states;
    return states.filter(
      (s) => s.countryCode === selectedCountry.code || s.countryName === selectedCountry.name,
    );
  }, [states, selectedCountry]);

  const availableCities = useMemo(() => {
    if (!config.state) return cities;
    return cities.filter((c) => c.stateName === config.state);
  }, [cities, config.state]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") updateField("avatar", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const fullName = `${config.firstName} ${config.lastName}`.trim();
      await updateProfile.mutateAsync({
        firstName: config.firstName.trim(),
        lastName: config.lastName.trim(),
        fullName,
        metadata: {
          avatar: config.avatar,
          phone: config.phone.trim(),
          addressLine1: config.addressLine1.trim(),
          addressLine2: config.addressLine2.trim(),
          country: config.country,
          state: config.state,
          city: config.city,
          pincode: config.pincode.trim(),
        },
      });
      setIsSaved(true);
      toast.success("Profile changes saved");
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile changes");
    }
  };

  if (isLoading && !me) {
    return <p className="text-xs text-slate-500 py-4">Loading profile from PostgreSQL...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Avatar & Identity Header */}
      <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
          {config.avatar ? (
            <img src={config.avatar} alt={config.firstName} className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-7 h-7 text-slate-400" />
          )}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm bg-primary text-white hover:bg-primary-hover cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Photo
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            {config.avatar && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => updateField("avatar", "")}
                className="h-7 text-xs rounded-sm"
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-[11px] text-slate-400">Recommended square image (PNG or JPG).</p>
        </div>
      </div>

      {/* Basic Information */}
      <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Basic Information
        </h6>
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
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email</Label>
            <Input type="email" value={config.email} disabled className="h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-900" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone Number</Label>
            <Input
              type="tel"
              value={config.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="h-9 text-xs rounded-xs"
              placeholder="+1 555-010-0000"
            />
          </div>
        </div>
      </div>

      {/* Address Information */}
      <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Address Information
        </h6>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Address Line 1</Label>
            <Input value={config.addressLine1} onChange={(e) => updateField("addressLine1", e.target.value)} className="h-9 text-xs rounded-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Address Line 2</Label>
            <Input value={config.addressLine2} onChange={(e) => updateField("addressLine2", e.target.value)} className="h-9 text-xs rounded-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Country</Label>
            <Select
              value={config.country}
              onValueChange={(val) => setConfig((prev) => ({ ...prev, country: val, state: "", city: "" }))}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent>
                {config.country && !countries.some((c) => c.name === config.country) && (
                  <SelectItem value={config.country}>{config.country}</SelectItem>
                )}
                {countries.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">State</Label>
            <Select
              value={config.state}
              onValueChange={(val) => setConfig((prev) => ({ ...prev, state: val, city: "" }))}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent>
                {config.state && !availableStates.some((s) => s.name === config.state) && (
                  <SelectItem value={config.state}>{config.state}</SelectItem>
                )}
                {availableStates.map((s) => (
                  <SelectItem key={s.id} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City</Label>
            <Select value={config.city} onValueChange={(val) => updateField("city", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select City" />
              </SelectTrigger>
              <SelectContent>
                {config.city && !availableCities.some((c) => c.name === config.city) && (
                  <SelectItem value={config.city}>{config.city}</SelectItem>
                )}
                {availableCities.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Pincode</Label>
            <Input value={config.pincode} onChange={(e) => updateField("pincode", e.target.value)} className="h-9 text-xs rounded-xs" />
          </div>
        </div>
      </div>

      {/* Form Action Controls */}
      <div className="flex items-center justify-between pt-2">
        {isSaved ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-4 h-4" /> Changes saved to PostgreSQL
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setConfig(profileFromUser(me))} className="rounded-sm">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={updateProfile.isPending} className="rounded-sm bg-primary text-white">
            {updateProfile.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
};
