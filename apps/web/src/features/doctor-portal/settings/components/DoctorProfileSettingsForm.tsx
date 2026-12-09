/**
 * @file DoctorProfileSettingsForm.tsx
 * @description Doctor personal and clinical profile settings form matching doctors-profile-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorProfileSettingsForm
 */

import React, { useEffect, useRef, useState } from "react";
import { Upload, Save } from "lucide-react";
import { Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";
import { useDepartments } from "@/lib/hooks/use-departments";

export const DoctorProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const { data: departments = [] } = useDepartments();
  const updateProfile = useUpdateMyProfile();
  const fileRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [experience, setExperience] = useState("");
  const [licenseId, setLicenseId] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");

  useEffect(() => {
    if (!me) return;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    setFirstName(me.firstName || parts[0] || "");
    setLastName(me.lastName || parts.slice(1).join(" ") || "");
    setEmail(me.email || "");
    setPhone(String(meta.phone || ""));
    setDesignation(String(meta.designation || ""));
    setDepartment(String(meta.department || ""));
    setExperience(String(meta.experience || ""));
    setLicenseId(String(meta.licenseId || ""));
    setBio(String(meta.bio || ""));
    setAvatar(String(meta.avatar || ""));
  }, [me]);

  const deptNames = Array.from(
    new Set([
      ...departments.map((d) => d.name),
      ...(department ? [department] : []),
    ]),
  );

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        metadata: {
          phone,
          designation,
          department,
          experience,
          licenseId,
          bio,
          avatar,
        },
      });
      toast.success("Doctor profile settings saved");
    } catch {
      toast.error("Failed to save doctor profile settings");
    }
  };

  const initials = `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "DR";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-xs">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          Basic Information
        </h5>

        {/* Profile Avatar Upload */}
        <div className="flex items-center gap-4 mb-4">
          {avatar ? (
            <img
              src={avatar}
              alt={`${firstName} ${lastName}`.trim() || "Doctor"}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary font-bold text-base flex items-center justify-center border-2 border-primary/20 shrink-0">
              {initials}
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
                className="h-7 text-xs rounded-xs"
              >
                <Upload className="w-3.5 h-3.5 mr-1" /> Change Photo
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setAvatar("")}
                className="h-7 text-xs text-rose-500 hover:text-rose-600"
              >
                Remove
              </Button>
            </div>
            <p className="text-[11px] text-slate-400 mb-0">
              Allowed JPG, PNG or WEBP. Max size of 2MB.
            </p>
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              First Name <span className="text-danger">*</span>
            </label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Last Name <span className="text-danger">*</span>
            </label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Email Address <span className="text-danger">*</span>
            </label>
            <Input
              type="email"
              value={email}
              readOnly
              className="h-8 text-xs rounded-xs bg-slate-50 dark:bg-slate-800"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Phone Number <span className="text-danger">*</span>
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Designation
            </label>
            <Input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-8 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-xs"
            >
              <option value="">Select Department</option>
              {deptNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Years of Experience
            </label>
            <Input
              type="number"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Medical License ID
            </label>
            <Input
              value={licenseId}
              onChange={(e) => setLicenseId(e.target.value)}
              className="h-8 text-xs rounded-xs"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
            Biography & Summary
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full p-2.5 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 text-xs leading-relaxed"
          />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={updateProfile.isPending}
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1" />{" "}
          {updateProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
