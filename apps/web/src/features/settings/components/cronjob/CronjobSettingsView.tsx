/**
 * @file CronjobSettingsView.tsx
 * @description Cronjob scheduling configuration view matching cronjob-settings.html.
 *
 * Implements:
 * - Cronjob URL webhook link input with copy-to-clipboard functionality
 * - Interactive interval tag pill input supporting dynamic chip creation and deletion
 * - Scheduler status metrics (Active, last run, next run)
 * - Cancel and Save Changes actions with feedback confirmation
 *
 * @module features/settings/components/cronjob/CronjobSettingsView
 */

import React, { useState } from "react";
import { Copy, Check, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INITIAL_CRONJOB_CONFIG } from "../../data/mock-settings-data";
import type { CronjobConfig } from "../../types/settings";

export const CronjobSettingsView: React.FC = () => {
  const [cronConfig, setCronConfig] = useState<CronjobConfig>(INITIAL_CRONJOB_CONFIG);
  const [link, setLink] = useState(cronConfig.cronLink);
  const [intervals, setIntervals] = useState<string[]>(["1 Day", "1 Hour"]);
  const [newInterval, setNewInterval] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Copy cron link to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Add interval tag chip
  const handleAddInterval = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newInterval.trim()) {
      e.preventDefault();
      if (!intervals.includes(newInterval.trim())) {
        setIntervals([...intervals, newInterval.trim()]);
      }
      setNewInterval("");
    }
  };

  // Remove interval tag chip
  const handleRemoveInterval = (tag: string) => {
    setIntervals(intervals.filter((i) => i !== tag));
  };

  // Save changes
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setCronConfig((prev) => ({
      ...prev,
      cronLink: link,
      executionInterval: intervals.join(", "),
    }));
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  // Reset form
  const handleCancel = () => {
    setLink(cronConfig.cronLink);
    setIntervals(cronConfig.executionInterval.split(", ").map((s) => s.trim()));
    setNewInterval("");
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Success feedback alert */}
      {savedFeedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Cronjob configuration saved successfully!</span>
        </div>
      )}

      {/* Overview Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
            <PlayCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>Status</span>
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {cronConfig.status || "Active"}
          </span>
        </div>

        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>Last Execution</span>
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {cronConfig.lastRun || "Today, 04:00 AM"}
          </span>
        </div>

        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Next Execution</span>
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {cronConfig.nextRun || "Tomorrow, 04:00 AM"}
          </span>
        </div>
      </div>

      {/* Form Fields Section */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        {/* Cronjob Link Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-3">
            <Label htmlFor="cron-link" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Cronjob Link
            </Label>
          </div>
          <div className="lg:col-span-9 flex items-center gap-2">
            <Input
              id="cron-link"
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="h-9 text-xs rounded-xs font-mono"
              placeholder="https://..."
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleCopyLink}
              className="h-9 w-9 shrink-0 rounded-xs border-slate-200 dark:border-slate-700"
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4 text-slate-500" />
              )}
            </Button>
          </div>
        </div>

        {/* Execution Interval Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          <div className="lg:col-span-3 pt-2">
            <Label htmlFor="cron-interval" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Execution Interval
            </Label>
          </div>
          <div className="lg:col-span-9 space-y-2">
            <div className="min-h-9 p-1.5 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 flex flex-wrap items-center gap-1.5">
              {intervals.map((interval) => (
                <span
                  key={interval}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-xs"
                >
                  {interval}
                  <button
                    type="button"
                    onClick={() => handleRemoveInterval(interval)}
                    className="hover:text-rose-600 focus:outline-none"
                    aria-label={`Remove ${interval}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                id="cron-interval"
                type="text"
                value={newInterval}
                onChange={(e) => setNewInterval(e.target.value)}
                onKeyDown={handleAddInterval}
                placeholder="Type and press Enter (e.g. 30 Minutes)..."
                className="flex-1 min-w-[200px] border-0 outline-none bg-transparent text-xs text-slate-800 dark:text-slate-200 px-1 py-0.5"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Specify intervals at which automated tasks (email reminders, queue clears) are dispatched.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex items-center justify-end gap-2.5">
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
