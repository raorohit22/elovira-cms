/**
 * @file ReceptionistQueuePreferencesForm.tsx
 * @description Queue Management Preferences wired cleanly to `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistQueuePreferencesForm
 */

import React from "react";
import { Button, Input, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, toast, Label } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  queueCapacity: "100",
  tokenPrefix: "T-",
  notifyTurn: "2",
  autoGenerateToken: true,
  resetQueueDaily: true,
  soundChime: true,
  kioskDisplayEnabled: true,
};

export const ReceptionistQueuePreferencesForm: React.FC = () => {
  const { value, me, save, isSaving } = useProfilePreference("receptionistQueuePrefs", DEFAULTS);
  const [form, setForm] = useServerDraft(value, me);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Queue preferences saved");
    } catch {
      toast.error("Failed to save queue preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Queue Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Configure automated token issuance, waiting room capacity, and calling announcements.</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <Label className="block text-xs font-semibold">Default Queue Capacity</Label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.queueCapacity} onValueChange={(queueCapacity) => setForm((p) => ({ ...p, queueCapacity }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 Patients</SelectItem>
                <SelectItem value="50">50 Patients</SelectItem>
                <SelectItem value="100">100 Patients</SelectItem>
                <SelectItem value="unlimited">Unlimited</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <Label className="block text-xs font-semibold">Token Prefix</Label>
          <div className="sm:col-span-2 max-w-xs"><Input value={form.tokenPrefix} onChange={(e) => setForm((p) => ({ ...p, tokenPrefix: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        </div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Auto-Generate Check-in Token</span><Switch checked={Boolean(form.autoGenerateToken)} onCheckedChange={(autoGenerateToken) => setForm((p) => ({ ...p, autoGenerateToken }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Reset Queue Sequence Daily</span><Switch checked={Boolean(form.resetQueueDaily)} onCheckedChange={(resetQueueDaily) => setForm((p) => ({ ...p, resetQueueDaily }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Enable Lobby Call Chime</span><Switch checked={Boolean(form.soundChime)} onCheckedChange={(soundChime) => setForm((p) => ({ ...p, soundChime }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Kiosk Self Check-in Display</span><Switch checked={Boolean(form.kioskDisplayEnabled)} onCheckedChange={(kioskDisplayEnabled) => setForm((p) => ({ ...p, kioskDisplayEnabled }))} /></div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Queue Preferences"}
        </Button>
      </div>
    </form>
  );
};
