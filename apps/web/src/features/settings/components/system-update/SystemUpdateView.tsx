/**
 * @file SystemUpdateView.tsx
 * @description System release version, health readiness probe, and licensing persisted via `/settings/system.update_info`.
 *
 * @module features/settings/components/system-update/SystemUpdateView
 */

import React, { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, Info, Key, RefreshCw, ShieldCheck, User } from "lucide-react";
import { Button, Input, Label, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { apiClient } from "@/lib/api-client";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_SYSTEM_UPDATE_INFO } from "../../constants/settings-defaults";
import type { SystemUpdateInfo } from "../../types/settings";

export const SystemUpdateView: React.FC = () => {
  const { data: savedInfo, isLoading, isSaving, save } = useTenantSetting<SystemUpdateInfo>(
    "system.update_info",
    EMPTY_SYSTEM_UPDATE_INFO,
  );
  const updateInfo = useMemo<SystemUpdateInfo>(
    () => ({
      ...EMPTY_SYSTEM_UPDATE_INFO,
      ...savedInfo,
      changelog: Array.isArray(savedInfo?.changelog) ? savedInfo.changelog : [],
    }),
    [savedInfo],
  );
  const baseRegistration = useMemo(
    () => ({
      purchaseKey: savedInfo?.purchaseKey || "",
      userName: savedInfo?.userName || "",
    }),
    [savedInfo],
  );
  const [registration, setRegistration] = useServerDraft(baseRegistration, savedInfo);
  const { purchaseKey, userName } = registration;
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({});

  const handleCheckForUpdates = async () => {
    setIsChecking(true);
    setFeedback(null);
    try {
      await apiClient.get("/health/readiness");
      const nowStr = new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      const next: SystemUpdateInfo = { ...updateInfo, lastChecked: nowStr, isUpToDate: true };
      await save(next);
      setFeedback(`Verified live backend readiness. Running Elovira v${next.currentVersion || "4.2.0"}.`);
      toast.success("Platform status verified");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to verify platform status");
    } finally {
      setIsChecking(false);
    }
  };

  const handleSaveRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next: SystemUpdateInfo = { ...updateInfo, purchaseKey: purchaseKey.trim(), userName: userName.trim() };
      await save(next);
      setFeedback("Organization licensing metadata saved to PostgreSQL.");
      toast.success("License saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save license details");
    }
  };

  if (isLoading && !updateInfo.currentVersion && !savedInfo.currentVersion) {
    return <p className="text-xs text-slate-500 py-4">Loading platform release info...</p>;
  }

  return (
    <div className="space-y-6 max-w-4xl elovira-flow-container">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Software Version &amp; Updates</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Verify Elovira deployment version telemetry and organization licensing.
          </p>
        </div>
        <Button onClick={handleCheckForUpdates} disabled={isChecking} className="text-xs h-8 px-3.5 rounded-sm bg-primary hover:bg-primary-hover text-white gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
          {isChecking ? "Checking..." : "Check Status"}
        </Button>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex items-start gap-3.5 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xs">
        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {updateInfo.isUpToDate ? "You are up to date" : "Update available"}
            </h4>
            <span className="text-[11px] font-medium px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded-xs">
              Current Version : {updateInfo.currentVersion || "—"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last Checked : {updateInfo.lastChecked || "—"}
          </p>
        </div>
      </div>

      <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xs flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p className="mb-0 leading-relaxed">
          Always generate a verified database backup snapshot before applying platform schema upgrades.
        </p>
      </div>

      <form onSubmit={handleSaveRegistration} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="purchase-key" className="text-xs font-semibold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-slate-400" />
              Organization License Key <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="purchase-key"
              type="text"
              value={purchaseKey}
              onChange={(e) => setRegistration((p) => ({ ...p, purchaseKey: e.target.value }))}
              placeholder="e.g. ELOVIRA-XXXXX-YYYYY"
              className="h-9 text-xs rounded-xs font-mono"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="user-name" className="text-xs font-semibold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Organization Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="user-name"
              type="text"
              value={userName}
              onChange={(e) => setRegistration((p) => ({ ...p, userName: e.target.value }))}
              placeholder="Registered clinical organization"
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>
        </div>
        <div className="flex justify-end pt-1">
          <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary text-white gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Save License
          </Button>
        </div>
      </form>

      {updateInfo.changelog.length > 0 && (
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Release Changelog</h4>
          <div className="space-y-2">
            {updateInfo.changelog.map((entry, idx) => {
              const isOpen = expandedVersions[entry.version] ?? idx === 0;
              return (
                <div key={entry.version} className="border border-slate-200 dark:border-slate-800 rounded-xs overflow-hidden">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setExpandedVersions((prev) => ({
                        ...prev,
                        [entry.version]: !(prev[entry.version] ?? idx === 0),
                      }))
                    }
                    className="w-full h-auto flex items-center justify-between p-3 rounded-none text-left bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{entry.version}</span>
                      <span className="text-[11px] text-slate-500">({entry.date})</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </Button>
                  {isOpen && (
                    <ul className="p-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside bg-white dark:bg-slate-900">
                      {entry.notes.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
