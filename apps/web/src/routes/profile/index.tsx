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

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { INITIAL_USER_PROFILE } from "@/features/profile/data/mock-profile";
import type {
  UserProfile,
  PasswordChangeData,
} from "@/features/profile/types/profile";

export const Route = createFileRoute("/profile/")({
  component: ProfilePage,
});

function ProfilePage() {
  const [userProfile, setUserProfile] =
    useState<UserProfile>(INITIAL_USER_PROFILE);

  const handleSaveProfile = (
    updatedProfile: UserProfile,
    _passwordData?: PasswordChangeData
  ) => {
    setUserProfile(updatedProfile);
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
        onSave={handleSaveProfile}
      />
    </div>
  );
}
