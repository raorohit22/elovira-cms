/**
 * @file ClearCacheSettingsView.tsx
 * @description Live Redis/server cache telemetry & client React Query cache flush backed by `/settings/ops/cache-stats` & `/settings/ops/cache-clear`.
 *
 * @module features/settings/components/clear-cache/ClearCacheSettingsView
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Database, Layers, RefreshCw, Server } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@elovira/ui";
import { apiClient } from "@/lib/api-client";

interface CacheStatsResponse {
  tenantId: string;
  cacheMode: "redis" | "memory";
  cachedKeys: number;
  settingsCached: number;
  heapUsedMb: number;
  rssMb: number;
  checkedAt: string;
}

interface CacheClearResponse {
  clearedSettings: number;
  clearedCacheKeys: number;
  cacheMode: "redis" | "memory";
  clearedAt: string;
}

export const ClearCacheSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const [lastClear, setLastClear] = useState<CacheClearResponse | null>(null);

  const { data: stats, isLoading } = useQuery<CacheStatsResponse>({
    queryKey: ["settings", "ops", "cache-stats"],
    queryFn: () => apiClient.get<CacheStatsResponse>("/settings/ops/cache-stats"),
    staleTime: 10_000,
  });

  const clearMutation = useMutation({
    mutationFn: () => apiClient.post<CacheClearResponse>("/settings/ops/cache-clear", {}),
    onSuccess: async (res) => {
      setLastClear(res);
      await qc.invalidateQueries();
      toast.success("Server and client caches cleared");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to clear cache"),
  });

  const cards = [
    {
      label: "Cache Backend",
      value: stats ? (stats.cacheMode === "redis" ? "Redis Cluster" : "In-Memory Fallback") : "—",
      desc: "Active distributed cache engine",
      icon: Server,
    },
    {
      label: "Cached Keys",
      value: stats ? String(stats.cachedKeys) : "—",
      desc: "Transient lookup entries stored",
      icon: Database,
    },
    {
      label: "Process Heap Usage",
      value: stats ? `${stats.heapUsedMb} MB` : "—",
      desc: "V8 active API worker heap allocation",
      icon: Layers,
    },
    {
      label: "Process RSS Memory",
      value: stats ? `${stats.rssMb} MB` : "—",
      desc: "Resident server memory footprint",
      icon: Server,
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xs">
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-0">
          Clearing server and browser query caches forces immediate fresh reads from PostgreSQL without logging out signed-in users.
        </p>
      </div>

      {lastClear && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Cleared <strong>{lastClear.clearedCacheKeys}</strong> cache keys and{" "}
            <strong>{lastClear.clearedSettings}</strong> settings entries at{" "}
            <strong>{new Date(lastClear.clearedAt).toLocaleTimeString()}</strong>.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="p-2 bg-primary/10 text-primary rounded-xs shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{card.label}</p>
                  <p className="text-[11px] text-slate-500">{card.desc}</p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                {isLoading ? "..." : card.value}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
        <Button
          onClick={() => clearMutation.mutate()}
          disabled={clearMutation.isPending}
          className="text-xs h-9 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${clearMutation.isPending ? "animate-spin" : ""}`} />
          {clearMutation.isPending ? "Clearing Cache..." : "Clear Cache Now"}
        </Button>
      </div>
    </div>
  );
};
