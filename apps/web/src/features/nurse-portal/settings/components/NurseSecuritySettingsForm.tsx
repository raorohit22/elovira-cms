/**
 * @file NurseSecuritySettingsForm.tsx
 * @description Authentication security & session management matching nurses-security-settings.html.
 *
 * @module features/nurse-portal/settings/components/NurseSecuritySettingsForm
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { KeyRound, Shield, Smartphone, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface SessionItem {
  id: string;
  device: string;
  isCurrent?: boolean;
  time: string;
}

const initialSessions: SessionItem[] = [
  {
    id: "1",
    device: "Chrome - Windows",
    isCurrent: true,
    time: "07 Jul 2026, 09:20 AM",
  },
  {
    id: "2",
    device: "Safari - iPhone 14",
    time: "06 Jul 2026, 06:45 PM",
  },
  {
    id: "3",
    device: "Edge - Windows",
    time: "04 Jul 2026, 11:05 AM",
  },
];

export const NurseSecuritySettingsForm: React.FC = () => {
  const [pinLogin, setPinLogin] = useState(false);
  const [biometricLogin, setBiometricLogin] = useState(true);
  const [sessions, setSessions] = useState<SessionItem[]>(initialSessions);

  const handleRevoke = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast.success("Session terminated successfully");
  };

  const handleRevokeAll = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    toast.success("Signed out from all secondary devices");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Security & Access</h2>
        <p className="text-xs text-muted-foreground">
          Manage clinical credential safeguards and authorized workstation sessions
        </p>
      </div>

      <div className="space-y-4">
        {/* Password */}
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">
                Password
              </h4>
              <p className="text-[11px] text-muted-foreground m-0">
                Change your account password regularly
              </p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-7 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/nurse-password-settings">Change</Link>
          </Button>
        </div>

        {/* PIN Login */}
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">
                PIN Login
              </h4>
              <p className="text-[11px] text-muted-foreground m-0">
                Use a 4-6 digit quick PIN on bedside tablets and workstation kiosks
              </p>
            </div>
          </div>
          <Switch checked={pinLogin} onCheckedChange={setPinLogin} />
        </div>

        {/* Biometrics */}
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground mb-0.5">
                Biometric Login
              </h4>
              <p className="text-[11px] text-muted-foreground m-0">
                Use fingerprint or Face ID authentication for rapid drug cabinet access
              </p>
            </div>
          </div>
          <Switch
            checked={biometricLogin}
            onCheckedChange={setBiometricLogin}
          />
        </div>
      </div>

      {/* Active Sessions */}
      <div className="p-4 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-bold text-foreground">
              Active Clinical Sessions
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Devices and terminals currently signed into Nancy Green's account
            </p>
          </div>
          <Button
            onClick={handleRevokeAll}
            size="sm"
            className="h-7 text-xs font-semibold rounded-xs bg-primary text-white"
          >
            <LogOut className="h-3.5 w-3.5 mr-1" />
            Sign Out From All Devices
          </Button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className="py-2.5 flex items-center justify-between"
            >
              <div>
                <span className="text-xs font-semibold text-foreground">
                  {sess.device}
                </span>
                {sess.isCurrent && (
                  <span className="ml-2 text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-xs">
                    This Terminal
                  </span>
                )}
                <span className="text-[11px] text-muted-foreground block">
                  {sess.time}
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
          ))}
        </div>
      </div>
    </div>
  );
};
