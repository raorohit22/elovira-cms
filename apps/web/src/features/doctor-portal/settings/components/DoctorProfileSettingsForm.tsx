/**
 * @file DoctorProfileSettingsForm.tsx
 * @description Doctor personal and clinical profile settings form matching doctors-profile-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorProfileSettingsForm
 */

import React, { useMemo, useRef } from "react";
import { Upload, Save } from "lucide-react";
import {
  Button,
  Input,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";
import { useDepartments } from "@/lib/hooks/use-departments";

const EMPTY_DOC_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  designation: "",
  department: "",
  experience: "",
  licenseId: "",
  bio: "",
  avatar: "",
};

export const DoctorProfileSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const { data: departments = [] } = useDepartments();
  const updateProfile = useUpdateMyProfile();
  const fileRef = useRef<HTMLInputElement>(null);

  const baseProfile = useMemo(() => {
    if (!me) return EMPTY_DOC_PROFILE;
    const parts = (me.fullName || "").trim().split(/\s+/);
    const meta = (me.profile || {}) as Record<string, unknown>;
    return {
      firstName: me.firstName || parts[0] || "",
      lastName: me.lastName || parts.slice(1).join(" ") || "",
      email: me.email || "",
      phone: String(meta.phone || ""),
      designation: String(meta.designation || ""),
      department: String(meta.department || ""),
      experience: String(meta.experience || ""),
      licenseId: String(meta.licenseId || ""),
      bio: String(meta.bio || ""),
      avatar: String(meta.avatar || ""),
    };
  }, [me]);

  const [form, setForm] = useServerDraft(baseProfile, me);
  const { firstName, lastName, email, phone, designation, department, experience, licenseId, bio, avatar } = form;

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
      if (typeof reader.result === "string") {
        const nextAvatar = reader.result;
        setForm((p) => ({ ...p, avatar: nextAvatar }));
      }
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
                onClick={() => setForm((p) => ({ ...p, avatar: "" }))}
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
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              First Name <span className="text-danger">*</span>
            </Label>
            <Input
              value={firstName}
              onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Last Name <span className="text-danger">*</span>
            </Label>
            <Input
              value={lastName}
              onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Email Address <span className="text-danger">*</span>
            </Label>
            <Input
              type="email"
              value={email}
              readOnly
              className="h-8 text-xs rounded-xs bg-slate-50 dark:bg-slate-800"
              required
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Phone Number <span className="text-danger">*</span>
            </Label>
            <Input
              value={phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Designation
            </Label>
            <Input
              value={designation}
              onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Department
            </Label>
            <Select
              value={department || "__none__"}
              onValueChange={(value) =>
                setForm((p) => ({ ...p, department: value === "__none__" ? "" : value }))
              }
            >
              <SelectTrigger className="w-full h-8 text-xs rounded-xs">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Select Department</SelectItem>
                {deptNames.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Years of Experience
            </Label>
            <Input
              type="number"
              value={experience}
              onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Medical License ID
            </Label>
            <Input
              value={licenseId}
              onChange={(e) => setForm((p) => ({ ...p, licenseId: e.target.value }))}
              className="h-8 text-xs rounded-xs"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <Label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
            Biography & Summary
          </Label>
          <Textarea
            value={bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            rows={3}
            className="rounded-xs text-xs leading-relaxed"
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
