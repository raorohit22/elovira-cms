/**
 * @file SystemUpdateView.tsx
 * @description System update status and license key registration view matching system-update.html.
 *
 * Implements:
 * - Update status card with "Check for Update" action trigger
 * - Version indicator badge (Current Version : 8.0) and last check timestamp
 * - Informational safety alert regarding database and file backups
 * - Purchase Key and Username licensing form with save action
 * - Version changelog history accordion
 *
 * @module features/settings/components/system-update/SystemUpdateView
 */

import React, { useState } from "react";
import {
  CheckCircle2,
  RefreshCw,
  Info,
  Key,
  User,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INITIAL_SYSTEM_UPDATE_INFO } from "../../data/mock-settings-data";
import type { SystemUpdateInfo } from "../../types/settings";

export const SystemUpdateView: React.FC = () => {
  const [updateInfo, setUpdateInfo] = useState<SystemUpdateInfo>(
    INITIAL_SYSTEM_UPDATE_INFO
  );
  const [purchaseKey, setPurchaseKey] = useState(updateInfo.purchaseKey || "");
  const [userName, setUserName] = useState(updateInfo.userName || "");
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({
    "Version 8.0": true,
  });

  // Check for updates simulation
  const handleCheckForUpdates = () => {
    setIsChecking(true);
    setFeedback(null);

    setTimeout(() => {
      const now = new Date();
      const timeStr = `Today ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
      setUpdateInfo((prev) => ({
        ...prev,
        lastChecked: timeStr,
        isUpToDate: true,
      }));
      setIsChecking(false);
      setFeedback("You are running the latest version of Preclinic (v8.0)!");
      setTimeout(() => setFeedback(null), 4000);
    }, 1200);
  };

  // Save license registration info
  const handleSaveRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateInfo((prev) => ({
      ...prev,
      purchaseKey,
      userName,
    }));
    setFeedback("Licensing details saved and verified successfully!");
    setTimeout(() => setFeedback(null), 4000);
  };

  const toggleVersionChangelog = (ver: string) => {
    setExpandedVersions((prev) => ({
      ...prev,
      [ver]: !prev[ver],
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Action Row */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Software Version & Updates
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Keep your Preclinic deployment secure with timely release packages.
          </p>
        </div>
        <Button
          onClick={handleCheckForUpdates}
          disabled={isChecking}
          className="text-xs h-8 px-3.5 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
          {isChecking ? "Checking..." : "Check for Update"}
        </Button>
      </div>

      {/* Toast Feedback Banner */}
      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Status Card matching preclinic-original */}
      <div className="flex items-start gap-3.5 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xs">
        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              You are up to date
            </h4>
            <span className="text-[11px] font-medium px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded-xs">
              Current Version : {updateInfo.currentVersion}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last Checked : {updateInfo.lastChecked}
          </p>
        </div>
      </div>

      {/* Warning/Info Box matching template */}
      <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xs flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="mb-0 leading-relaxed">
          Before updating, it&apos;s best to back up your files and database and review the changelog.
        </p>
      </div>

      {/* License Registration Form matching template */}
      <form onSubmit={handleSaveRegistration} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="purchase-key" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-slate-400" />
              Purchase Key <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="purchase-key"
              type="text"
              value={purchaseKey}
              onChange={(e) => setPurchaseKey(e.target.value)}
              placeholder="e.g. PRECLINIC-XXXXX-YYYYY"
              className="h-9 text-xs rounded-xs font-mono"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              User Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="user-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Registered buyer or company name"
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Save License
          </Button>
        </div>
      </form>

      {/* Changelog Accordion Section */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
          Release Changelog
        </h4>
        <div className="space-y-2">
          {updateInfo.changelog.map((entry) => {
            const isOpen = expandedVersions[entry.version] ?? false;
            return (
              <div
                key={entry.version}
                className="border border-slate-200 dark:border-slate-800 rounded-xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleVersionChangelog(entry.version)}
                  className="w-full flex items-center justify-between p-3 text-left bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {entry.version}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      ({entry.date})
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <ul className="p-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside bg-white dark:bg-slate-900">
                    {entry.notes.map((note, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {note}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
