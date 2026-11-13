/**
 * @file PharmacistSecuritySettingsForm.tsx
 * @description Pharmacist security settings and active login sessions matching pharmacist-security-settings.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistSecuritySettingsForm
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Edit3,
  Fingerprint,
  KeyRound,
  Laptop,
  LogOut,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface SessionItem {
  id: string;
  device: string;
  time: string;
  isCurrent: boolean;
  type: "desktop" | "mobile";
}

const INITIAL_SESSIONS: SessionItem[] = [
  {
    id: "sess-1",
    device: "Chrome - Windows",
    time: "07 Jul 2026, 09:20 AM",
    isCurrent: true,
    type: "desktop",
  },
  {
    id: "sess-2",
    device: "Safari - iPhone 14",
    time: "05 Jul 2026, 06:45 PM",
    isCurrent: false,
    type: "mobile",
  },
  {
    id: "sess-3",
    device: "Edge - Windows Workstation",
    time: "02 Jul 2026, 11:15 AM",
    isCurrent: false,
    type: "desktop",
  },
];

export const PharmacistSecuritySettingsForm: React.FC = () => {
  const [pinLogin, setPinLogin] = useState(false);
  const [biometricLogin, setBiometricLogin] = useState(true);
  const [sessions, setSessions] = useState<SessionItem[]>(INITIAL_SESSIONS);

  const handleRevokeSession = (id: string, device: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast.success(`Terminated session for "${device}".`);
  };

  const handleRevokeAll = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    toast.success("Signed out from all other active devices.");
  };

  return (
    <div className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Security Settings
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Security Toggles */}
        <div className="lg:col-span-7 space-y-4">
          {/* Password Item */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Password
                </h3>
                <p className="text-[11px] text-slate-500">
                  Manage your secure clinic access credentials
                </p>
              </div>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs font-semibold rounded-sm border-slate-200 dark:border-slate-800"
            >
              <Link to="/pharmacist-password-settings">
                <Edit3 className="w-3.5 h-3.5 mr-1" />
                Change
              </Link>
            </Button>
          </div>

          {/* PIN Login Item */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  PIN Login
                </h3>
                <p className="text-[11px] text-slate-400">
                  Use a 4-6 digit fast PIN for dispensing station verification
                </p>
              </div>
            </div>
            <Switch
              checked={pinLogin}
              onCheckedChange={(val) => {
                setPinLogin(val);
                toast.info(`PIN login ${val ? "enabled" : "disabled"}.`);
              }}
            />
          </div>

          {/* Biometric Item */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Biometric Login
                </h3>
                <p className="text-[11px] text-slate-400">
                  Use fingerprint scanner or Windows Hello / Touch ID
                </p>
              </div>
            </div>
            <Switch
              checked={biometricLogin}
              onCheckedChange={(val) => {
                setBiometricLogin(val);
                toast.info(`Biometric verification ${val ? "enabled" : "disabled"}.`);
              }}
            />
          </div>
        </div>

        {/* Right Column: Login Sessions */}
        <div className="lg:col-span-5">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-850 p-4 shadow-xs space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Login Sessions
              </h3>
              <p className="text-[11px] text-slate-500 mb-2">
                Active browsers &amp; clinical tablet devices
              </p>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleRevokeAll}
                className="w-full text-xs h-8 rounded-sm font-semibold"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Sign Out From All Devices
              </Button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    {sess.type === "desktop" ? (
                      <Laptop className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {sess.device}{" "}
                        {sess.isCurrent && (
                          <span className="text-[10px] text-emerald-600 font-semibold">
                            (This device)
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-slate-400">{sess.time}</p>
                    </div>
                  </div>

                  {!sess.isCurrent && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRevokeSession(sess.id, sess.device)}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
