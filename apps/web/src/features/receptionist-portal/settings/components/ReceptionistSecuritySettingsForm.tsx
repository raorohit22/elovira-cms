/**
 * @file ReceptionistSecuritySettingsForm.tsx
 * @description Receptionist Security Settings form matching receptionist-security-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistSecuritySettingsForm
 */

import React, { useState } from "react";
import { Shield, Monitor, Smartphone, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistSecuritySettingsForm: React.FC = () => {
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [ipWhitelisting, setIpWhitelisting] = useState(false);
  const [autoLockTerminal, setAutoLockTerminal] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Security settings updated successfully!");
  };

  const handleTerminateSessions = () => {
    toast.info("All other active device sessions have been terminated.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Security Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage terminal session locks, multi-factor authentication, and connected devices.
        </p>
      </div>

      <div className="space-y-5">
        {/* Two-Factor Authentication */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xs bg-primary/10 text-primary mt-0.5">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-foreground">Two-Factor Authentication (2FA)</p>
              <p className="text-[11px] text-muted-foreground max-w-md">
                Enforce OTP verification via SMS or Authenticator app every time you log into the receptionist terminal.
              </p>
            </div>
          </div>
          <Switch checked={twoFactorAuth} onCheckedChange={setTwoFactorAuth} />
        </div>

        {/* Session Timeout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Auto Lock Inactivity Timeout
            </label>
            <span className="text-[11px] text-muted-foreground">
              Lock terminal if inactive at front desk
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select timeout" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="15">15 Minutes</SelectItem>
                <SelectItem value="30">30 Minutes (Recommended)</SelectItem>
                <SelectItem value="60">1 Hour</SelectItem>
                <SelectItem value="240">4 Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Switches */}
        <div className="space-y-4 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Hospital Network IP Whitelist</p>
              <p className="text-[11px] text-muted-foreground">
                Restrict login solely to authorized hospital intranet IP addresses
              </p>
            </div>
            <Switch checked={ipWhitelisting} onCheckedChange={setIpWhitelisting} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Fast PIN Screen Lock</p>
              <p className="text-[11px] text-muted-foreground">
                Allow 4-digit quick unlock when stepping away from the front desk
              </p>
            </div>
            <Switch checked={autoLockTerminal} onCheckedChange={setAutoLockTerminal} />
          </div>
        </div>

        {/* Active Sessions */}
        <div className="space-y-3 pt-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Active Terminal Sessions
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTerminateSessions}
              className="h-7 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xs"
            >
              <LogOut className="h-3 w-3 mr-1" />
              Terminate Others
            </Button>
          </div>

          <div className="space-y-2">
            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Monitor className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Front Desk Reception PC (Current Session)
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Chrome 126 • Windows 11 • IP: 192.168.1.102
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                Active Now
              </span>
            </div>

            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Reception Floor Tablet
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Mobile Safari • iPadOS 17 • Last active 2 hours ago
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toast.info("Revoked session on iPad")}
                className="h-7 text-xs text-muted-foreground hover:text-rose-600"
              >
                Revoke
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => toast.info("Security preferences reset")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Security Settings
        </Button>
      </div>
    </form>
  );
};
