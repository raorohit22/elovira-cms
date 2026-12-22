/**
 * @file IamAuditLogsPanel.tsx
 * @description Non-repudiable IAM decision, role inheritance, override, and delegation event log viewer.
 *
 * @module features/administration/iam-console/components/IamAuditLogsPanel
 */

import React from "react";
import { Badge } from "@elovira/ui";
import { useIamAuditLogs } from "@/lib/hooks/use-enterprise-governance";
import { formatMachineLabel, formatStatusText } from "@/lib/display-labels";

export const IamAuditLogsPanel: React.FC = () => {
  const { data: logs = [], isLoading } = useIamAuditLogs(100);

  if (isLoading) return <p className="text-xs text-slate-500 py-4">Loading IAM audit trail...</p>;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3 shadow-xs">
      <h5 className="text-sm font-bold text-slate-900 dark:text-white">
        Authorization & Role Governance Events ({logs.length})
      </h5>
      {logs.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">No authorization governance events recorded yet.</p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[60vh] overflow-y-auto">
          {logs.map((row, idx) => (
            <div key={String(row.id || idx)} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px]">
                    {formatMachineLabel(String(row.event_type || "EVENT"), "Event")}
                  </Badge>
                  {row.permission ? <span className="font-mono font-semibold">{String(row.permission)}</span> : null}
                  {row.target_role_name ? <Badge variant="secondary" className="text-[10px]">{String(row.target_role_name)}</Badge> : null}
                  {row.target_user_name || row.target_user_email ? (
                    <Badge variant="secondary" className="text-[10px]">
                      {String(row.target_user_name || row.target_user_email)}
                    </Badge>
                  ) : null}
                  {row.decision ? (
                    <Badge variant="outline" className="text-[10px]">{formatStatusText(String(row.decision))}</Badge>
                  ) : null}
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  Actor: {String(row.actor_name || row.actor_email || row.actor_user_id || "System")}
                  {row.reason ? ` — ${String(row.reason)}` : ""}
                </p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0">
                {row.created_at ? new Date(String(row.created_at)).toLocaleString() : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
