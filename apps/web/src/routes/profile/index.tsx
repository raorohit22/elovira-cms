/**
 * @file index.tsx
 * @description Pages - Profile route orchestrator matching profile.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Profile"
 * - Enterprise ProfileForm with avatar upload, personal details, address details, and password updating
 * - Standardized design tokens: rounded-xs card/inputs, rounded-sm buttons, shadow-xs
 *
 * @module routes/profile/index
 */

import { useMemo } from "react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";
import { apiClient } from "@/lib/api-client";
import type {
  UserProfile,
  PasswordChangeData,
} from "@/features/profile/types/profile";

export default function ProfilePage() {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const userProfile = useMemo<UserProfile>(() => {
    const parts = (me?.fullName || "").trim().split(/\s+/);
    const meta = (me?.profile || {}) as Record<string, unknown>;
    return {
      avatar: String(meta.avatar || ""),
      firstName: me?.firstName || parts[0] || "",
      lastName: me?.lastName || parts.slice(1).join(" ") || "",
      email: me?.email || "",
      phone: String(meta.phone || ""),
      addressLine1: String(meta.addressLine1 || meta.address || ""),
      addressLine2: String(meta.addressLine2 || ""),
      country: String(meta.country || ""),
      state: String(meta.state || ""),
      city: String(meta.city || ""),
      pincode: String(meta.pincode || meta.postalCode || ""),
    };
  }, [me]);

  const handleSaveProfile = async (
    updatedProfile: UserProfile,
    passwordData?: PasswordChangeData
  ) => {
    const fullName = `${updatedProfile.firstName} ${updatedProfile.lastName}`.trim();
    await updateProfile.mutateAsync({
      firstName: updatedProfile.firstName,
      lastName: updatedProfile.lastName,
      fullName,
      metadata: {
        phone: updatedProfile.phone,
        addressLine1: updatedProfile.addressLine1,
        addressLine2: updatedProfile.addressLine2,
        country: updatedProfile.country,
        state: updatedProfile.state,
        city: updatedProfile.city,
        pincode: updatedProfile.pincode,
        ...(updatedProfile.avatar && !updatedProfile.avatar.startsWith("blob:")
          ? { avatar: updatedProfile.avatar }
          : {}),
      },
    });
    if (passwordData) {
      await apiClient.post("/iam/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
    }
    toast.success("Profile updated");
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs */}
      <PageHeader
        title="Profile"
        breadcrumb={[{ title: "Pages" }, { title: "Profile" }]}
      />

      {/* Main Profile Form */}
      <ProfileForm
        initialProfile={userProfile}
        isSaving={updateProfile.isPending}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
