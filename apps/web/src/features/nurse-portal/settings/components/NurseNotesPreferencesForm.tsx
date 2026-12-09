/**
 * @file NurseNotesPreferencesForm.tsx
 * @description Nursing notes preferences wired to `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NurseNotesPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  template: "SOAP Format",
  autoSaveInterval: "Every 1 Minute",
  requireCoSign: true,
  spellCheck: true,
};

export const NurseNotesPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("nurseNotesPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Nursing notes preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Nursing Notes Preferences</h2>
        <p className="text-xs text-muted-foreground">Configure charting templates, draft auto-saving, and signature workflows</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Default Note Template</label>
          <Select value={form.template} onValueChange={(template) => setForm((p) => ({ ...p, template }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="SOAP Format">SOAP Format</SelectItem>
              <SelectItem value="Narrative Format">Narrative Format</SelectItem>
              <SelectItem value="Focus Charting">Focus Charting</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Auto-Save Interval</label>
          <Select value={form.autoSaveInterval} onValueChange={(autoSaveInterval) => setForm((p) => ({ ...p, autoSaveInterval }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Every 30 Seconds">Every 30 Seconds</SelectItem>
              <SelectItem value="Every 1 Minute">Every 1 Minute</SelectItem>
              <SelectItem value="Every 5 Minutes">Every 5 Minutes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Require Co-Sign for Critical Notes</h4>
            <p className="text-[11px] text-muted-foreground m-0">Critical nursing notes require charge nurse or physician co-sign</p>
          </div>
          <Switch checked={Boolean(form.requireCoSign)} onCheckedChange={(requireCoSign) => setForm((p) => ({ ...p, requireCoSign }))} />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Spell Check While Typing</h4>
            <p className="text-[11px] text-muted-foreground m-0">Highlight medical terminology and spelling checks</p>
          </div>
          <Switch checked={Boolean(form.spellCheck)} onCheckedChange={(spellCheck) => setForm((p) => ({ ...p, spellCheck }))} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
