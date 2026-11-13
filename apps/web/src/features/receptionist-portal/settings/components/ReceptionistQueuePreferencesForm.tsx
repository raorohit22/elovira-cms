/**
 * @file ReceptionistQueuePreferencesForm.tsx
 * @description Queue Management Preferences form matching receptionist-queue-preferences.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistQueuePreferencesForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistQueuePreferencesForm: React.FC = () => {
  const [queueCapacity, setQueueCapacity] = useState("100");
  const [tokenPrefix, setTokenPrefix] = useState("A-");
  const [notifyTurn, setNotifyTurn] = useState("2");
  const [autoGenerateToken, setAutoGenerateToken] = useState(true);
  const [resetQueueDaily, setResetQueueDaily] = useState(true);
  const [soundChime, setSoundChime] = useState(true);
  const [kioskDisplayEnabled, setKioskDisplayEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Queue preferences updated successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Queue Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure automated token issuance, waiting room capacity, and calling announcements.
        </p>
      </div>

      <div className="space-y-5">
        {/* Capacity */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Default Queue Capacity
            </label>
            <span className="text-[11px] text-muted-foreground">
              Maximum active patients permitted in waiting area
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={queueCapacity} onValueChange={setQueueCapacity}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select capacity" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="30">30 Patients</SelectItem>
                <SelectItem value="50">50 Patients</SelectItem>
                <SelectItem value="100">100 Patients (Recommended)</SelectItem>
                <SelectItem value="unlimited">Unlimited</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Token Prefix */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Token Prefix
            </label>
            <span className="text-[11px] text-muted-foreground">
              Character prefix printed on queue tickets
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Input
              value={tokenPrefix}
              onChange={(e) => setTokenPrefix(e.target.value)}
              className="h-9 text-xs rounded-xs"
              placeholder="e.g. A-"
            />
          </div>
        </div>

        {/* Notify Before Turn */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Notify Patient Before Turn
            </label>
            <span className="text-[11px] text-muted-foreground">
              SMS alert triggering when turn approaches
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={notifyTurn} onValueChange={setNotifyTurn}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select trigger" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="1">1 Patient Ahead</SelectItem>
                <SelectItem value="2">2 Patients Ahead</SelectItem>
                <SelectItem value="3">3 Patients Ahead</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Switches */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Auto Token Generation</p>
              <p className="text-[11px] text-muted-foreground">
                Issue queue token immediately when patient arrives and checks in
              </p>
            </div>
            <Switch
              checked={autoGenerateToken}
              onCheckedChange={setAutoGenerateToken}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Reset Queue Daily</p>
              <p className="text-[11px] text-muted-foreground">
                Automatically reset token counter back to 001 at midnight
              </p>
            </div>
            <Switch
              checked={resetQueueDaily}
              onCheckedChange={setResetQueueDaily}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Chime Sound Alert</p>
              <p className="text-[11px] text-muted-foreground">
                Play acoustic chime when receptionist clicks 'Call Next'
              </p>
            </div>
            <Switch
              checked={soundChime}
              onCheckedChange={setSoundChime}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Enable Kiosk Display Feed</p>
              <p className="text-[11px] text-muted-foreground">
                Broadcast current serving numbers to waiting hall TV monitors
              </p>
            </div>
            <Switch
              checked={kioskDisplayEnabled}
              onCheckedChange={setKioskDisplayEnabled}
            />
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
          onClick={() => toast.info("Settings reset")}
        >
          Reset
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Preferences
        </Button>
      </div>
    </form>
  );
};
