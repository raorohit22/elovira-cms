/**
 * @file BreakGlassReviewPanel.tsx
 * @description Healthcare emergency Break-Glass review queue and active session termination panel.
 *
 * @module features/administration/iam-console/components/BreakGlassReviewPanel
 */

import React, { useState } from "react";
import { Badge, Button, Input } from "@elovira/ui";
import { formatMachineLabel, formatStatusText } from "@/lib/display-labels";
import {
  useBreakGlassSessions,
  useReviewBreakGlass,
  useRevokeBreakGlass,
} from "@/lib/hooks/use-enterprise-governance";

export const BreakGlassReviewPanel: React.FC = () => {
  const { data: sessions = [], isLoading } = useBreakGlassSessions(false);
  const revoke = useRevokeBreakGlass();
  const review = useReviewBreakGlass();
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  if (isLoading) return <p className="text-xs text-slate-500 py-4">Loading emergency Break-Glass log...</p>;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3 shadow-xs">
      <div className="flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">
          Emergency Break-Glass Sessions ({sessions.length})
        </h5>
      </div>

      {sessions.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">No emergency patient access overrides recorded.</p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sessions.map((s) => (
            <div key={s.id} className="py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={s.status === "ACTIVE" ? "border-amber-300 bg-amber-50 text-amber-800 text-[10px]" : "text-[10px]"}>
                    {formatStatusText(s.status)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">{formatMachineLabel(s.emergencyCategory)}</Badge>
                  <Badge variant="outline" className={s.reviewStatus === "FLAGGED" ? "border-rose-300 text-rose-700 text-[10px]" : s.reviewStatus === "APPROVED" ? "border-emerald-300 text-emerald-700 text-[10px]" : "text-[10px]"}>
                    Review: {formatStatusText(s.reviewStatus)}
                  </Badge>
                  <span className="text-slate-600">
                    Patient: {s.patientName || s.patientId} | Staff: {s.userName || s.userId}
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{s.reason}</p>
                <p className="text-[11px] text-slate-500">
                  Activated {new Date(s.activatedAt).toLocaleString()} - Expires {new Date(s.expiresAt).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {s.status === "ACTIVE" && (
                  <Button type="button" variant="destructive" size="sm" onClick={() => revoke.mutate(s.id)} className="h-7 text-xs">
                    Revoke Now
                  </Button>
                )}
                {s.reviewStatus === "PENDING_REVIEW" && (
                  <>
                    <Input
                      className="h-7 w-40 text-xs rounded-xs"
                      placeholder="Compliance notes..."
                      value={notesById[s.id] || ""}
                      onChange={(e) => setNotesById((p) => ({ ...p, [s.id]: e.target.value }))}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => review.mutate({ id: s.id, reviewStatus: "APPROVED", reviewNotes: notesById[s.id] })} className="h-7 text-xs text-emerald-700">
                      Approve
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => review.mutate({ id: s.id, reviewStatus: "FLAGGED", reviewNotes: notesById[s.id] })} className="h-7 text-xs text-rose-700">
                      Flag
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
