/**
 * @file SecuritySettingsView.tsx
 * @description Security controls, password, 2FA, contact verification and active session manager matching security-settings.html.
 *
 * Supports:
 * - Password management dialog trigger
 * - Two-factor authentication & Google authentication toggles
 * - Associated phone number & email address modification
 * - Account deactivation and deletion safeguards
 * - Active browsers & devices session tracking and revocation
 *
 * @module features/settings/components/account/security/SecuritySettingsView
 */

import React, { useState } from "react";
import {
  Edit2,
  Trash2,
  Ban,
  LogOut,
  Laptop,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { PhoneVerificationModal } from "./PhoneVerificationModal";
import { EmailVerificationModal } from "./EmailVerificationModal";
import {
  INITIAL_SECURITY_CONFIG,
  INITIAL_DEVICE_SESSIONS,
} from "../../../data/mock-settings-data";
import type {
  SecurityConfig,
  SecurityDeviceSession,
} from "../../../types/settings";

export const SecuritySettingsView: React.FC = () => {
  const [securityConfig, setSecurityConfig] = useState<SecurityConfig>(INITIAL_SECURITY_CONFIG);
  const [sessions, setSessions] = useState<SecurityDeviceSession[]>(INITIAL_DEVICE_SESSIONS);

  // Modals state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Feedback message
  const [feedback, setFeedback] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  /** Toggles 2FA switch */
  const toggle2FA = (checked: boolean) => {
    setSecurityConfig((prev) => ({ ...prev, twoFactorEnabled: checked }));
    showNotification(`Two-Factor Authentication ${checked ? "enabled" : "disabled"}`);
  };

  /** Toggles Google Auth switch */
  const toggleGoogleAuth = (checked: boolean) => {
    setSecurityConfig((prev) => ({ ...prev, googleAuthEnabled: checked }));
    showNotification(`Google Authentication ${checked ? "connected" : "disconnected"}`);
  };

  /** Revoke single device session */
  const handleRevokeSession = (sessionId: string, deviceName: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    showNotification(`Signed out from ${deviceName}`);
  };

  /** Revoke all other device sessions */
  const handleRevokeAllSessions = () => {
    // Keep only the primary/first session
    setSessions((prev) => (prev.length > 0 ? [prev[0]] : []));
    showNotification("Successfully signed out from all other devices");
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback Notification */}
      {feedback && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Security Settings Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Password */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Password
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Set a unique password to secure the account
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setIsPasswordModalOpen(true)}
              className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700"
              title="Change Password"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
            </Button>
          </div>

          {/* Two Factor Authentication */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Two Factor Authentication
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Use your mobile phone to receive security PIN.
              </p>
            </div>
            <Switch
              checked={securityConfig.twoFactorEnabled}
              onCheckedChange={toggle2FA}
            />
          </div>

          {/* Google Authentication */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Google Authentication
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect to Google
              </p>
            </div>
            <Switch
              checked={securityConfig.googleAuthEnabled}
              onCheckedChange={toggleGoogleAuth}
            />
          </div>

          {/* Phone Number */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Phone Number
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {securityConfig.phoneNumber || "No phone number linked"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setIsPhoneModalOpen(true)}
                className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700"
                title="Change Phone Number"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                  setSecurityConfig((prev) => ({ ...prev, phoneNumber: "" }));
                  showNotification("Phone number removed");
                }}
                className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 text-rose-500 hover:text-rose-600"
                title="Remove Phone Number"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Email Address */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Email Address
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {securityConfig.emailAddress}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setIsEmailModalOpen(true)}
                className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700"
                title="Change Email Address"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => showNotification("Primary email address cannot be cleared")}
                className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 text-slate-400"
                title="Remove Email Address"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Deactivate Account */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Deactivate Account
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your account will be deactivated and reactivated upon signing in again.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setIsDeactivateModalOpen(true)}
              className="h-8 w-8 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 text-amber-600 hover:text-amber-700"
              title="Deactivate Account"
            >
              <Ban className="w-3.5 h-3.5" />
            </Button>
          </div>

          {/* Delete Account */}
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
            <div>
              <h5 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                Delete Account
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your account will be permanently deleted along with all related medical configurations.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setIsDeleteModalOpen(true)}
              className="h-8 w-8 rounded-sm shadow-xs border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              title="Delete Account"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Right Column: Browsers & Devices */}
        <div className="lg:col-span-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50 dark:bg-slate-900/60 p-4 space-y-4">
            <div>
              <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                Browsers & Devices
              </h6>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                The associated browsers & devices
              </p>
              <Button
                type="button"
                size="sm"
                onClick={handleRevokeAllSessions}
                className="w-full h-8 text-xs rounded-sm bg-primary text-white flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign out from all
              </Button>
            </div>

            {/* Sessions List */}
            <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-1">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <Laptop className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {session.deviceName}
                      </p>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {session.lastActive}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleRevokeSession(session.id, session.deviceName)}
                    className="h-7 w-7 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-600 shrink-0"
                    title={`Sign out ${session.deviceName}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => showNotification("Password changed successfully")}
      />

      {/* Phone Verification Modal */}
      <PhoneVerificationModal
        isOpen={isPhoneModalOpen}
        currentPhone={securityConfig.phoneNumber}
        onClose={() => setIsPhoneModalOpen(false)}
        onSuccess={(newPhone) => {
          setSecurityConfig((prev) => ({ ...prev, phoneNumber: newPhone }));
          showNotification("Phone number updated successfully");
        }}
      />

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={isEmailModalOpen}
        currentEmail={securityConfig.emailAddress}
        onClose={() => setIsEmailModalOpen(false)}
        onSuccess={(newEmail) => {
          setSecurityConfig((prev) => ({ ...prev, emailAddress: newEmail }));
          showNotification("Email address updated successfully");
        }}
      />

      {/* Deactivate Account Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeactivateModalOpen}
        onClose={() => setIsDeactivateModalOpen(false)}
        onConfirm={() => {
          setIsDeactivateModalOpen(false);
          showNotification("Account deactivated. You will be signed out.");
        }}
        title="Deactivate Account"
        description="Are you sure you want to deactivate your account? It will be reactivated next time you sign in."
      />

      {/* Delete Account Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          setIsDeleteModalOpen(false);
          showNotification("Account scheduled for deletion.");
        }}
        title="Delete Account"
        description="Are you sure you want to permanently delete your account? This action cannot be undone."
      />
    </div>
  );
};
