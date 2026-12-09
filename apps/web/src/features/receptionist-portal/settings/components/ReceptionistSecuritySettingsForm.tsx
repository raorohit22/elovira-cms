/**
 * @file ReceptionistSecuritySettingsForm.tsx
 * @description Receptionist Security Settings wired to `/iam/me` & `/iam/me/sessions`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistSecuritySettingsForm
 */

import React, { useEffect, useState } from "react";
import { Shield, Monitor, LogOut } from "lucide-react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import {
  useLogoutAllSessions,
  useMySessions,
  useProfilePreference,
  useRevokeMySession,
} from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  twoFactorAuth: true,
  sessionTimeout: "30",
  ipWhitelisting: false,
  autoLockTerminal: true,
};

export const ReceptionistSecuritySettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("receptionistSecurity", DEFAULTS);
  const { data: sessions = [] } = useMySessions();
  const revokeSession = useRevokeMySession();
  const logoutAll = useLogoutAllSessions();
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Security settings saved");
    } catch {
      toast.error("Failed to save security settings");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Security Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Manage terminal session locks, multi-factor authentication, and connected sessions.</p>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-between">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div><p className="text-xs font-bold">Two-Factor Authentication (2FA)</p><p className="text-[11px] text-muted-foreground">Enforce OTP verification for terminal access</p></div>
          </div>
          <Switch checked={Boolean(form.twoFactorAuth)} onCheckedChange={(twoFactorAuth) => setForm((p) => ({ ...p, twoFactorAuth }))} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Auto Lock Inactivity Timeout</label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.sessionTimeout} onValueChange={(sessionTimeout) => setForm((p) => ({ ...p, sessionTimeout }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 Minutes</SelectItem>
                <SelectItem value="30">30 Minutes</SelectItem>
                <SelectItem value="60">1 Hour</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div><p className="text-xs font-semibold">Auto Lock Terminal</p><p className="text-[11px] text-muted-foreground">Require PIN unlock when returning from idle</p></div>
          <Switch checked={Boolean(form.autoLockTerminal)} onCheckedChange={(autoLockTerminal) => setForm((p) => ({ ...p, autoLockTerminal }))} />
        </div>
      </div>

      <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold">Active Sessions ({sessions.length})</h3>
          <Button type="button" size="sm" variant="outline" onClick={() => logoutAll.mutate()} className="h-7 text-xs">
            <LogOut className="h-3.5 w-3.5 mr-1" /> Sign Out All Others
          </Button>
        </div>
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center justify-between text-xs py-1.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2"><Monitor className="h-4 w-4 text-muted-foreground" /><span>{s.device} ({s.location})</span></div>
            {!s.isCurrent && (
              <Button type="button" variant="ghost" size="icon-xs" className="text-rose-500" onClick={() => revokeSession.mutate(s.id)}>
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Security Settings"}
        </Button>
      </div>
    </form>
  );
};
