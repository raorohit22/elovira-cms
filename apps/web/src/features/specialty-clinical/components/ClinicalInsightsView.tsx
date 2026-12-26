/**
 * @file ClinicalInsightsView.tsx
 * @description Live Clinical Decision Support (CDS) Radar wired to `/clinic/insights`.
 *
 * @module features/specialty-clinical/components/ClinicalInsightsView
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import {
  Button,
  Badge,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { formatStatusText } from "@/lib/display-labels";

interface InsightRow {
  id: string;
  patient_name: string;
  patient_mrn: string;
  insight_type: string;
  severity: "CRITICAL" | "HIGH" | "WARNING" | string;
  title: string;
  description: string;
  recommended_action: string;
  status: string;
  override_reason?: string | null;
  created_at: string;
}

export const ClinicalInsightsView: React.FC = () => {
  const queryClient = useQueryClient();
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [overrideNote, setOverrideNote] = useState<Record<string, string>>({});

  const { data: insights = [] } = useQuery<InsightRow[]>({
    queryKey: ["clinical-insights"],
    queryFn: () => apiClient.get<InsightRow[]>("/clinic/insights"),
  });

  const scanMutation = useMutation({
    mutationFn: () => apiClient.post("/clinic/insights/evaluate", {}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["clinical-insights"] }),
  });

  const ackMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: "ACKNOWLEDGED" | "OVERRIDDEN"; reason?: string }) =>
      apiClient.patch(`/clinic/insights/${id}/acknowledge`, { status, overrideReason: reason }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["clinical-insights"] }),
  });

  const filtered = insights.filter((item) => severityFilter === "ALL" || item.severity === severityFilter);

  return (
    <div className="space-y-4">
      <div data-icon-trigger="true" className="flex flex-wrap items-center justify-between gap-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <AnimatedIcon name="insights" size={26} />
          <div>
            <h5 className="text-sm font-bold">Clinical Decision Support (CDS) & Risk Radar</h5>
            <p className="text-xs text-muted-foreground">Live PostgreSQL scan of high-MEWS assessments, critical glycemic events & overdue screenings</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="h-8 w-36 rounded-xs text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Severities</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="WARNING">Warning</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" onClick={() => scanMutation.mutate()} disabled={scanMutation.isPending} className="bg-primary text-white text-xs h-8">
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${scanMutation.isPending ? "animate-spin" : ""}`} />
            Run Live CDS Scan
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-xs text-muted-foreground">
            No active clinical insights match this filter. Click "Run Live CDS Scan" to evaluate current clinical telemetry.
          </div>
        ) : (
          filtered.map((ins) => (
            <div key={ins.id} className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`h-4 w-4 ${ins.severity === "CRITICAL" ? "text-rose-600" : "text-amber-500"}`} />
                  <span className="text-sm font-semibold">{ins.title}</span>
                  <Badge variant={ins.severity === "CRITICAL" ? "destructive" : "secondary"} className="text-[10px]">
                    {formatStatusText(ins.severity)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {ins.patient_name} ({ins.patient_mrn})
                  </Badge>
                </div>
                <Badge variant={ins.status === "ACTIVE" ? "default" : "secondary"} className="text-[10px]">
                  {formatStatusText(ins.status)}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{ins.description}</p>
              <div className="text-xs rounded-xs bg-primary/5 border border-primary/20 p-2">
                <strong>Recommended Action:</strong> {ins.recommended_action}
              </div>

              {ins.status === "ACTIVE" ? (
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <Input
                    value={overrideNote[ins.id] || ""}
                    onChange={(e) => setOverrideNote((prev) => ({ ...prev, [ins.id]: e.target.value }))}
                    placeholder="Optional clinical justification..."
                    className="h-7 w-64 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => ackMutation.mutate({ id: ins.id, status: "OVERRIDDEN", reason: overrideNote[ins.id] })}
                    className="h-7 text-xs"
                  >
                    Override
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => ackMutation.mutate({ id: ins.id, status: "ACKNOWLEDGED", reason: overrideNote[ins.id] })}
                    className="h-7 text-xs bg-primary text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Acknowledge
                  </Button>
                </div>
              ) : (
                ins.override_reason && (
                  <div className="text-[11px] text-muted-foreground">Clinician Note: {ins.override_reason}</div>
                )
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
