/**
 * @file SecuritySettingsView.tsx
 * @description Account security controls wired to `/iam/me`, `/iam/me/sessions`, `/iam/change-password`, and `/iam/me/deletion-request`.
 *
 * @module features/settings/components/account/security/SecuritySettingsView
 */

import React, { useState } from "react";
import { Ban, Check, Edit2, Laptop, LogOut, Trash2 } from "lucide-react";
import { Button, Switch, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import {
  useLogoutAllSessions,
  useMyProfile,
  useMySessions,
  useProfilePreference,
  useRevokeMySession,
  useUpdateMyProfile,
} from "@/lib/hooks/use-iam-profile";
import { useAuthStore } from "@/store/auth";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { EmailVerificationModal } from "./EmailVerificationModal";
import { PhoneVerificationModal } from "./PhoneVerificationModal";
import { FastLockSettings } from "@/features/fast-lock/components/FastLockSettings";

interface SecurityPreferences extends Record<string, unknown> {
  twoFactorEnabled: boolean;
  googleAuthEnabled: boolean;
  recoveryPhone: string;
  recoveryEmail: string;
}

export const SecuritySettingsView: React.FC = () => {
  const logout = useAuthStore((s) => s.logout);
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const { value: prefs, save: saveSecurityPrefs } = useProfilePreference<SecurityPreferences>(
    "securitySettings",
    { twoFactorEnabled: false, googleAuthEnabled: false, recoveryPhone: "", recoveryEmail: "" },
  );
  const { data: sessions = [], isLoading: loadingSessions } = useMySessions();
  const revokeSession = useRevokeMySession();
  const logoutAll = useLogoutAllSessions();

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const metaPhone = typeof me?.profile?.phone === "string" ? me.profile.phone : "";
  const effectivePhone = prefs.recoveryPhone || metaPhone;
  const effectiveEmail = prefs.recoveryEmail || me?.email || "";

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    toast.success(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const updatePref = async (patch: Partial<SecurityPreferences>, notice: string) => {
    try {
      await saveSecurityPrefs({ ...prefs, ...patch });
      showNotice(notice);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update security setting");
    }
  };

  const handleRevokeSession = async (id: string, deviceName: string) => {
    await revokeSession.mutateAsync(id);
    showNotice(`Signed out from ${deviceName}`);
  };

  const handleRevokeAll = async () => {
    await logoutAll.mutateAsync();
    showNotice("Signed out from all secondary sessions");
  };

  const handleDeactivate = async () => {
    setIsDeactivateModalOpen(false);
    await updateProfile.mutateAsync({ metadata: { deactivatedAt: new Date().toISOString() } });
    toast.success("Account deactivated");
    logout();
  };

  const handleDeleteRequest = async () => {
    setIsDeleteModalOpen(false);
    try {
      await apiClient.post("/iam/me/deletion-request", {
        reason: "Account deletion requested via Account Security Settings",
      });
      showNotice("Account erasure request submitted to Governance");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit account deletion request");
    }
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xs text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-medium">
          <Check className="w-4 h-4" />
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-3">
          <FastLockSettings />

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Password</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">Set a unique password to secure your account</p>
            </div>
            <Button type="button" variant="outline" size="icon" onClick={() => setIsPasswordModalOpen(true)} className="h-8 w-8 rounded-sm" title="Change Password">
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Two Factor Authentication</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">Receive verification challenges on trusted sign-ins</p>
            </div>
            <Switch
              checked={Boolean(prefs.twoFactorEnabled)}
              onCheckedChange={(val) => updatePref({ twoFactorEnabled: val }, `2FA ${val ? "enabled" : "disabled"}`)}
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Authenticator App</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">Use TOTP verification via Google or Microsoft Authenticator</p>
            </div>
            <Switch
              checked={Boolean(prefs.googleAuthEnabled)}
              onCheckedChange={(val) => updatePref({ googleAuthEnabled: val }, `Authenticator app ${val ? "enabled" : "disabled"}`)}
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recovery Phone Number</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">{effectivePhone || "No phone number linked"}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button type="button" variant="outline" size="icon" onClick={() => setIsPhoneModalOpen(true)} className="h-8 w-8 rounded-sm" title="Change Phone Number">
                <Edit2 className="w-3.5 h-3.5" />
              </Button>
              {effectivePhone && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => updatePref({ recoveryPhone: "" }, "Recovery phone removed")}
                  className="h-8 w-8 rounded-sm text-rose-500 hover:text-rose-600"
                  title="Remove Phone Number"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recovery Email Address</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">{effectiveEmail || "No email linked"}</p>
            </div>
            <Button type="button" variant="outline" size="icon" onClick={() => setIsEmailModalOpen(true)} className="h-8 w-8 rounded-sm" title="Update Recovery Email">
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Deactivate Account</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">Temporarily suspend active sessions for this user profile</p>
            </div>
            <Button type="button" variant="outline" size="icon" onClick={() => setIsDeactivateModalOpen(true)} className="h-8 w-8 rounded-sm text-amber-600" title="Deactivate Account">
              <Ban className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-rose-600 dark:text-rose-400">Delete Account</h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">Submit a formal GDPR Article 17 erasure request</p>
            </div>
            <Button type="button" variant="outline" size="icon" onClick={() => setIsDeleteModalOpen(true)} className="h-8 w-8 rounded-sm border-rose-200 text-rose-600" title="Delete Account">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50 dark:bg-slate-900/60 p-4 space-y-4">
            <div>
              <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-100 uppercase tracking-wide">Browsers &amp; Devices</h6>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Active sessions tracked in PostgreSQL</p>
              <Button
                type="button"
                size="sm"
                onClick={handleRevokeAll}
                disabled={logoutAll.isPending || sessions.length === 0}
                className="w-full h-8 text-xs rounded-sm bg-primary text-white flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign out from all
              </Button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-1">
              {loadingSessions && <p className="text-xs text-slate-400 py-2">Loading device sessions...</p>}
              {!loadingSessions && sessions.length === 0 && (
                <p className="text-xs text-slate-400 py-2">No active secondary sessions recorded.</p>
              )}
              {sessions.map((session) => (
                <div key={session.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <Laptop className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{session.device}</p>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {session.location} · {new Date(session.lastActive).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleRevokeSession(session.id, session.device)}
                    className="h-7 w-7 rounded-sm text-slate-500 hover:text-rose-600 shrink-0"
                    title={`Sign out ${session.device}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} onSuccess={() => showNotice("Password changed successfully")} />
      <PhoneVerificationModal isOpen={isPhoneModalOpen} currentPhone={effectivePhone} onClose={() => setIsPhoneModalOpen(false)} onSuccess={(newPhone) => updatePref({ recoveryPhone: newPhone }, "Recovery phone updated")} />
      <EmailVerificationModal isOpen={isEmailModalOpen} currentEmail={effectiveEmail} onClose={() => setIsEmailModalOpen(false)} onSuccess={(newEmail) => updatePref({ recoveryEmail: newEmail }, "Recovery email updated")} />
      <DeleteConfirmModal isOpen={isDeactivateModalOpen} onClose={() => setIsDeactivateModalOpen(false)} onConfirm={handleDeactivate} title="Deactivate Account" description="Are you sure you want to deactivate this account session now?" />
      <DeleteConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDeleteRequest} title="Submit Erasure Request" description="Submit a formal GDPR account deletion request for administrative review?" />
    </div>
  );
};
