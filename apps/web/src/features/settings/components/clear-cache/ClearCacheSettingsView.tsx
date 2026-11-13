/**
 * @file ClearCacheSettingsView.tsx
 * @description Clear cache settings management view matching clear-cache-settings.html.
 *
 * Implements:
 * - Informational notice explaining consequences of flushing cached data
 * - Cache categorization metrics breakdown (App cache, compiled views, routes, config)
 * - Interactive asynchronous clearing simulation with loading spinner and success notification
 * - Follows enterprise token standards (rounded-xs cards, rounded-sm buttons)
 *
 * @module features/settings/components/clear-cache/ClearCacheSettingsView
 */

import React, { useState } from "react";
import { RefreshCw, CheckCircle2, Database, Layers, FileCode2, Route } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CacheCategory {
  id: string;
  name: string;
  description: string;
  size: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CACHE_CATEGORIES: CacheCategory[] = [
  {
    id: "app",
    name: "Application Cache",
    description: "Temporary storage of calculated queries and API responses",
    size: "24.5 MB",
    icon: Database,
  },
  {
    id: "views",
    name: "Compiled Views",
    description: "Pre-rendered UI component views and stylesheet caches",
    size: "12.3 MB",
    icon: Layers,
  },
  {
    id: "config",
    name: "Configuration Cache",
    description: "Aggregated environment configuration settings",
    size: "4.1 MB",
    icon: FileCode2,
  },
  {
    id: "routes",
    name: "Route Cache",
    description: "Optimized URL routing tables and path manifests",
    size: "2.8 MB",
    icon: Route,
  },
];

export const ClearCacheSettingsView: React.FC = () => {
  const [isClearing, setIsClearing] = useState(false);
  const [lastClearedTime, setLastClearedTime] = useState<string | null>(null);
  const [clearedSize, setClearedSize] = useState<string | null>(null);

  // Clear all cache handler with realistic simulated delay
  const handleClearCache = () => {
    setIsClearing(true);
    setClearedSize(null);

    setTimeout(() => {
      setIsClearing(false);
      setLastClearedTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setClearedSize("43.7 MB");
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Primary informative explanation matching preclinic-original */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xs">
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-0">
          Clearing the cache may improve performance but will remove temporary files,
          stored preferences, and cached data from websites and applications.
        </p>
      </div>

      {/* Success banner if recently cleared */}
      {lastClearedTime && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center justify-between text-emerald-800 dark:text-emerald-300 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Cache cleared successfully at <strong>{lastClearedTime}</strong>. Freed <strong>{clearedSize}</strong> of storage.
            </span>
          </div>
        </div>
      )}

      {/* Cache Metrics Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CACHE_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.id}
              className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {cat.name}
                  </h4>
                  <span className="text-[11px] font-mono px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-400">
                    {lastClearedTime ? "0 KB" : cat.size}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {cat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Trigger Button */}
      <div className="pt-2">
        <Button
          onClick={handleClearCache}
          disabled={isClearing}
          className="text-xs h-9 px-5 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isClearing ? "animate-spin" : ""}`} />
          {isClearing ? "Clearing Cache..." : "Clear Cache"}
        </Button>
      </div>
    </div>
  );
};
