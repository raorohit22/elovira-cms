/**
 * @file PreferencesSettingsView.tsx
 * @description Clinic module preferences and feature toggles matching preferences-settings.html.
 *
 * @module features/settings/components/website/preferences/PreferencesSettingsView
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { INITIAL_PREFERENCES } from "../../../data/mock-settings-data";
import type { PreferenceItem } from "../../../types/settings";

export const PreferencesSettingsView: React.FC = () => {
  const [preferences, setPreferences] = useState<PreferenceItem[]>(INITIAL_PREFERENCES);

  /** Toggle a specific preference item */
  const handleToggle = (id: string, isEnabled: boolean) => {
    setPreferences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isEnabled } : item))
    );
  };

  /** Cancel changes */
  const handleCancel = () => {
    setPreferences(INITIAL_PREFERENCES);
  };

  /** Save changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {preferences.map((item) => (
          <Card key={item.id} className="rounded-xs shadow-none border hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
            <CardContent className="p-3.5 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {item.title}
              </span>
              <Switch
                checked={item.isEnabled}
                onCheckedChange={(checked) => handleToggle(item.id, checked)}
                aria-label={`Toggle ${item.title}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
