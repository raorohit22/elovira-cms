/**
 * @file QueueTokenPrefixView.tsx
 * @description Queue token display and announcement configuration persisted via `/settings/website.queue_token_prefix`.
 *
 * @module features/settings/components/website/prefixes/QueueTokenPrefixView
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Input,
  Label,
  Switch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_QUEUE_TOKEN_CONFIG } from "../../../constants/settings-defaults";
import type { QueueTokenPrefixConfig } from "../../../types/settings";

export const QueueTokenPrefixView: React.FC = () => {
  const { data: savedConfig, isLoading, isSaving, save } = useTenantSetting<QueueTokenPrefixConfig>(
    "website.queue_token_prefix",
    EMPTY_QUEUE_TOKEN_CONFIG,
  );
  const [config, setConfig] = useState<QueueTokenPrefixConfig>(EMPTY_QUEUE_TOKEN_CONFIG);

  useEffect(() => {
    if (savedConfig) setConfig({ ...EMPTY_QUEUE_TOKEN_CONFIG, ...savedConfig });
  }, [savedConfig]);

  const updateField = <K extends keyof QueueTokenPrefixConfig>(
    field: K,
    val: QueueTokenPrefixConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [field]: val }));
  };

  const handleCancel = () => setConfig({ ...EMPTY_QUEUE_TOKEN_CONFIG, ...savedConfig });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(config);
      toast.success("Queue token prefix configuration saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save queue token settings");
    }
  };

  if (isLoading && !config.tokenPrefix && !savedConfig.tokenPrefix) {
    return <p className="text-xs text-slate-500 py-4">Loading queue token configuration...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/prefixes-settings">
          <Button type="button" variant="ghost" size="sm" className="text-xs h-8 px-2.5 rounded-sm gap-1 text-slate-600 dark:text-slate-400">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to General Prefixes
          </Button>
        </Link>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Queue Token Configuration
        </h6>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Token Prefix</Label>
            <Input
              type="text"
              value={config.tokenPrefix}
              onChange={(e) => updateField("tokenPrefix", e.target.value)}
              className="h-9 text-xs rounded-xs font-mono"
              placeholder="e.g. T-"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Announcement Language</Label>
            <Select value={config.announcementLanguage} onValueChange={(val) => updateField("announcementLanguage", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                {["English", "Spanish", "French", "Arabic"].map((lang) => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Display &amp; Announcement Settings
        </h6>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Show token prefix on the Token Display Board
              </Label>
              <p className="text-xs text-slate-500">When enabled, prefixes appear next to number on waiting room monitors</p>
            </div>
            <Switch checked={config.showTokenPrefixOnDisplay} onCheckedChange={(val) => updateField("showTokenPrefixOnDisplay", val)} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Announce token number via voice call-out
              </Label>
              <p className="text-xs text-slate-500">Use text-to-speech speaker system when patient is called to consultation</p>
            </div>
            <Switch checked={config.announceTokenViaVoice} onCheckedChange={(val) => updateField("announceTokenViaVoice", val)} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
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
