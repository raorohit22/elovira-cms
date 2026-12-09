/**
 * @file PharmacistSecuritySettingsForm.tsx
 * @description Pharmacist security settings wired to `/iam/me/sessions` & `/iam/me`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistSecuritySettingsForm
 */

import React from "react";
import { Link } from "react-router";
import { Fingerprint, KeyRound, Laptop, LogOut, Smartphone } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import {
  useLogoutAllSessions,
  useMySessions,
  useProfilePreference,
  useRevokeMySession,
} from "@/lib/hooks/use-iam-profile";

export const PharmacistSecuritySettingsForm: React.FC = () => {
  const { value: secPrefs, save } = useProfilePreference("pharmacistSecurity", {
    pinLogin: false,
    biometricLogin: true,
  });
  const { data: sessions = [], isLoading } = useMySessions();
  const revokeSession = useRevokeMySession();
  const logoutAll = useLogoutAllSessions();

  const togglePref = async (key: "pinLogin" | "biometricLogin", checked: boolean) => {
    try {
      await save({ ...secPrefs, [key]: checked });
      toast.success("Security setting saved");
    } catch {
      toast.error("Failed to save setting");
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Security Settings
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0"><KeyRound className="w-5 h-5" /></div>
              <div><h3 className="text-xs font-semibold">Password</h3><p className="text-[11px] text-slate-500">Manage your secure clinic access credentials</p></div>
            </div>
            <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-xs font-semibold rounded-sm">
              <Link to="/pharmacist-password-settings">Change Password</Link>
            </Button>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0"><Smartphone className="w-5 h-5" /></div>
              <div><h3 className="text-xs font-semibold">Quick PIN Access</h3><p className="text-[11px] text-slate-500">Use terminal PIN for dispensing verification</p></div>
            </div>
            <Switch checked={Boolean(secPrefs.pinLogin)} onCheckedChange={(v) => togglePref("pinLogin", v)} />
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0"><Fingerprint className="w-5 h-5" /></div>
              <div><h3 className="text-xs font-semibold">Biometric Authentication</h3><p className="text-[11px] text-slate-500">Controlled substance vault biometric verification</p></div>
            </div>
            <Switch checked={Boolean(secPrefs.biometricLogin)} onCheckedChange={(v) => togglePref("biometricLogin", v)} />
          </div>
        </div>

        <div className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold">Active Sessions</h3>
            <Button size="sm" variant="outline" onClick={() => logoutAll.mutate()} className="h-7 text-[11px]">
              <LogOut className="w-3 h-3 mr-1" /> Revoke All
            </Button>
          </div>
          {sessions.length === 0 ? (
            <p className="text-slate-400">{isLoading ? "Loading sessions..." : "No active sessions."}</p>
          ) : (
            sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Laptop className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="font-semibold">{s.device} {s.isCurrent && <span className="text-emerald-600">(Current)</span>}</p>
                    <p className="text-[11px] text-slate-400">{s.location} · {s.lastActive}</p>
                  </div>
                </div>
                {!s.isCurrent && (
                  <Button variant="ghost" size="icon-xs" className="text-rose-500" onClick={() => revokeSession.mutate(s.id)}>
                    <LogOut className="w-3.5 h-3.5" />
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
