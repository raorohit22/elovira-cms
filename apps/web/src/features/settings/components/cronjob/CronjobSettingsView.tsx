/**
 * @file CronjobSettingsView.tsx
 * @description Live scheduled task manager (`/scheduling/tasks`) and webhook config (`/settings/system.cronjob_config`).
 *
 * @module features/settings/components/cronjob/CronjobSettingsView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, Clock, Copy, PlayCircle } from "lucide-react";
import { Button, Input, Label, Switch, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { apiClient } from "@/lib/api-client";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_CRONJOB_CONFIG } from "../../constants/settings-defaults";
import type { CronjobConfig } from "../../types/settings";

interface ScheduledTaskRecord {
  id: string;
  name: string;
  cronExpression: string;
  targetService: string;
  action: string;
  timezone: string;
  isActive: boolean;
}

export const CronjobSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const { data: savedConfig, isSaving, save } = useTenantSetting<CronjobConfig>(
    "system.cronjob_config",
    EMPTY_CRONJOB_CONFIG,
  );
  const { data: tasks = [] } = useQuery<ScheduledTaskRecord[]>({
    queryKey: ["scheduling", "tasks"],
    queryFn: () => apiClient.get<ScheduledTaskRecord[]>("/scheduling/tasks"),
  });

  const toggleTaskMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiClient.patch(`/scheduling/tasks/${id}/toggle`, { isActive }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["scheduling", "tasks"] });
      toast.success("Scheduled job status updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to toggle job"),
  });

  const baseCron = useMemo(
    () => ({
      link: savedConfig.cronLink || "",
      intervals: savedConfig.executionInterval
        ? savedConfig.executionInterval.split(",").map((s) => s.trim()).filter(Boolean)
        : ([] as string[]),
    }),
    [savedConfig],
  );
  const [cronForm, setCronForm] = useServerDraft(baseCron, savedConfig);
  const { link, intervals } = cronForm;
  const [newInterval, setNewInterval] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleCopyLink = () => {
    void navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddInterval = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newInterval.trim()) {
      e.preventDefault();
      const candidate = newInterval.trim();
      setCronForm((prev) =>
        prev.intervals.includes(candidate)
          ? prev
          : { ...prev, intervals: [...prev.intervals, candidate] },
      );
      setNewInterval("");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save({ ...savedConfig, cronLink: link, executionInterval: intervals.join(", ") });
      setSavedFeedback(true);
      toast.success("Cronjob configuration saved");
      setTimeout(() => setSavedFeedback(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save cronjob configuration");
    }
  };

  const activeCount = tasks.filter((t) => t.isActive).length;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl elovira-flow-container">
      {savedFeedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Cronjob configuration saved to PostgreSQL!</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
            <PlayCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>Active Scheduled Jobs</span>
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {activeCount} / {tasks.length} Enabled
          </span>
        </div>
        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>Last Execution</span>
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{savedConfig.lastRun || "—"}</span>
        </div>
        <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Next Execution</span>
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{savedConfig.nextRun || "—"}</span>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Registered PostgreSQL Scheduler Jobs
          </h6>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs">
            {tasks.map((task) => (
              <div key={task.id} className="p-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{task.name}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {task.cronExpression} · {task.targetService}.{task.action} ({task.timezone})
                  </p>
                </div>
                <Switch
                  checked={task.isActive}
                  onCheckedChange={(checked) => toggleTaskMutation.mutate({ id: task.id, isActive: checked })}
                  aria-label={`Toggle ${task.name}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <Label htmlFor="cron-link" className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cronjob Link
          </Label>
          <div className="lg:col-span-9 flex items-center gap-2">
            <Input id="cron-link" type="text" value={link} onChange={(e) => setCronForm((p) => ({ ...p, link: e.target.value }))} className="h-9 text-xs rounded-xs font-mono" />
            <Button type="button" variant="outline" size="icon" onClick={handleCopyLink} className="h-9 w-9 shrink-0 rounded-xs" title="Copy to clipboard">
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          <Label htmlFor="cron-interval" className="lg:col-span-3 pt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Execution Interval
          </Label>
          <div className="lg:col-span-9 space-y-2">
            <div className="min-h-9 p-1.5 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 flex flex-wrap items-center gap-1.5">
              {intervals.map((interval) => (
                <span key={interval} className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-xs">
                  {interval}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() =>
                      setCronForm((p) => ({
                        ...p,
                        intervals: p.intervals.filter((i) => i !== interval),
                      }))
                    }
                    className="h-4 w-4 p-0 hover:text-rose-600"
                    aria-label={`Remove ${interval}`}
                  >
                    ×
                  </Button>
                </span>
              ))}
              <Input
                id="cron-interval"
                type="text"
                value={newInterval}
                onChange={(e) => setNewInterval(e.target.value)}
                onKeyDown={handleAddInterval}
                placeholder="Type interval and press Enter..."
                className="h-7 flex-1 min-w-[200px] border-0 shadow-none focus-visible:ring-0 bg-transparent text-xs px-1 py-0.5"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5">
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
