/**
 * @file NurseSecuritySettingsForm.tsx
 * @description Authentication security & session management wired to `/iam/me/sessions` & `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NurseSecuritySettingsForm
 */

import React from "react";
import { Link } from "react-router";
import { KeyRound, Shield, Smartphone, LogOut } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import {
  useLogoutAllSessions,
  useMySessions,
  useProfilePreference,
  useRevokeMySession,
} from "@/lib/hooks/use-iam-profile";

export const NurseSecuritySettingsForm: React.FC = () => {
  const { value: secPrefs, save, me } = useProfilePreference("nurseSecurity", {
    pinLogin: false,
    biometricLogin: true,
  });
  const { data: sessions = [], isLoading } = useMySessions();
  const revokeSession = useRevokeMySession();
  const logoutAll = useLogoutAllSessions();

  const togglePref = async (key: "pinLogin" | "biometricLogin", checked: boolean) => {
    try {
      await save({ ...secPrefs, [key]: checked });
      toast.success("Security preference updated");
    } catch {
      toast.error("Failed to save preference");
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await revokeSession.mutateAsync(id);
      toast.success("Session terminated");
    } catch {
      toast.error("Failed to revoke session");
    }
  };

  const handleRevokeAll = async () => {
    try {
      await logoutAll.mutateAsync();
      toast.success("Signed out from all secondary devices");
    } catch {
      toast.error("Failed to revoke sessions");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Security &amp; Access</h2>
        <p className="text-xs text-muted-foreground">
          Manage clinical credential safeguards and authorized workstation sessions
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">Password</h4>
              <p className="text-[11px] text-muted-foreground m-0">Change your account password regularly</p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="h-7 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground">
            <Link to="/nurse-password-settings">Change</Link>
          </Button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">PIN Login</h4>
              <p className="text-[11px] text-muted-foreground m-0">Use a quick PIN on bedside tablets and workstation kiosks</p>
            </div>
          </div>
          <Switch checked={Boolean(secPrefs.pinLogin)} onCheckedChange={(v) => togglePref("pinLogin", v)} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">Biometric Login</h4>
              <p className="text-[11px] text-muted-foreground m-0">Use fingerprint or Face ID for rapid medication cabinet access</p>
            </div>
          </div>
          <Switch checked={Boolean(secPrefs.biometricLogin)} onCheckedChange={(v) => togglePref("biometricLogin", v)} />
        </div>
      </div>

      <div className="p-4 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-bold text-foreground">Active Clinical Sessions</h4>
            <p className="text-[11px] text-muted-foreground">
              Devices and terminals signed into {me?.fullName || "your"} account
            </p>
          </div>
          <Button onClick={handleRevokeAll} disabled={logoutAll.isPending} size="sm" className="h-7 text-xs font-semibold rounded-xs bg-primary text-white">
            <LogOut className="h-3.5 w-3.5 mr-1" />
            Sign Out From All Devices
          </Button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sessions.length === 0 ? (
            <p className="py-3 text-xs text-muted-foreground">
              {isLoading ? "Loading active sessions..." : "No active terminal sessions found."}
            </p>
          ) : (
            sessions.map((sess) => (
              <div key={sess.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground">{sess.device}</span>
                  {sess.isCurrent && (
                    <span className="ml-2 text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-xs">
                      This Terminal
                    </span>
                  )}
                  <span className="text-[11px] text-muted-foreground block">
                    {sess.location} · {sess.lastActive}
                  </span>
                </div>
                {!sess.isCurrent && (
                  <Button
                    onClick={() => handleRevoke(sess.id)}
                    variant="ghost"
                    size="icon-xs"
                    className="h-7 w-7 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
