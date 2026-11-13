/**
 * @file NurseNotesPreferencesForm.tsx
 * @description Nursing notes and charting format preferences matching nurses-notes-preferences.html.
 *
 * @module features/nurse-portal/settings/components/NurseNotesPreferencesForm
 */

import React, { useState } from "react";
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

export const NurseNotesPreferencesForm: React.FC = () => {
  const [template, setTemplate] = useState("SOAP Format");
  const [autoSaveInterval, setAutoSaveInterval] = useState("Every 1 Minute");
  const [requireCoSign, setRequireCoSign] = useState(true);
  const [spellCheck, setSpellCheck] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Nursing notes preferences saved!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Nursing Notes Preferences</h2>
        <p className="text-xs text-muted-foreground">
          Configure charting templates, draft auto-saving, and note signature workflows
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Default Note Template
          </label>
          <Select value={template} onValueChange={setTemplate}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SOAP Format">SOAP Format</SelectItem>
              <SelectItem value="Narrative Format">Narrative Format</SelectItem>
              <SelectItem value="Focus Charting">Focus Charting</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Auto-Save Interval
          </label>
          <Select value={autoSaveInterval} onValueChange={setAutoSaveInterval}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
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
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Require Co-Sign for Critical Notes
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Critical nursing notes must be co-signed by charge nurse or attending physician before finalizing
            </p>
          </div>
          <Switch checked={requireCoSign} onCheckedChange={setRequireCoSign} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Spell Check While Typing
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Highlight spelling errors and medical terminology while writing nursing notes
            </p>
          </div>
          <Switch checked={spellCheck} onCheckedChange={setSpellCheck} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
