/**
 * @file PreferencesSettingsView.tsx
 * @description Portal feature flags persisted via `/settings/website.preferences`.
 *
 * @module features/settings/components/website/preferences/PreferencesSettingsView
 */

import React, { useMemo } from "react";
import { Button, Card, CardContent, Switch, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { PreferenceItem } from "../../../types/settings";

const EMPTY_PREFERENCES: PreferenceItem[] = [];

export const PreferencesSettingsView: React.FC = () => {
  const { data: savedPreferences, isLoading, isSaving, save } = useTenantSetting<PreferenceItem[]>(
    "website.preferences",
    EMPTY_PREFERENCES,
  );
  const basePreferences = useMemo(
    () => (Array.isArray(savedPreferences) ? savedPreferences : EMPTY_PREFERENCES),
    [savedPreferences],
  );
  const [preferences, setPreferences, resetPreferences] = useServerDraft(
    basePreferences,
    savedPreferences,
  );

  const handleToggle = (id: string, isEnabled: boolean) => {
    setPreferences((prev) => prev.map((item) => (item.id === id ? { ...item, isEnabled } : item)));
  };

  const handleCancel = () => {
    resetPreferences();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(preferences);
      toast.success("Module preferences saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save preferences");
    }
  };

  if (isLoading && preferences.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading portal preferences...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {preferences.map((item) => (
          <Card key={item.id} className="rounded-xs shadow-none border hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
            <CardContent className="p-3.5 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">{item.title}</span>
              <Switch
                checked={item.isEnabled}
                onCheckedChange={(checked) => handleToggle(item.id, checked)}
                aria-label={`Toggle ${item.title}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="text-xs h-8 px-4 rounded-sm">
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
