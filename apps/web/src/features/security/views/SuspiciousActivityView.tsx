/**
 * @fileoverview Suspicious Activity Events, Triage & Configurable Detection Rules View
 * @module features/security/views/SuspiciousActivityView
 */

import React, { useState } from 'react';
import { ShieldAlert, Sliders } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  LoadingState,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  StatusBadge,
  Switch,
  Textarea,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { formatSecurityClassificationLabel } from '@/lib/display-labels';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import {
  useDetectionRulesQuery,
  useSecurityEventsQuery,
  useSecurityMutations,
} from '../hooks/useSecurityCenter';
import type { InvestigationStatus, SecurityEventItem } from '../types/security';
import { formatSecurityTimestamp } from '../utils/ip-validation';

export const SuspiciousActivityView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [triaging, setTriaging] = useState<SecurityEventItem | null>(null);
  const [nextStatus, setNextStatus] = useState<InvestigationStatus>('investigating');
  const [notes, setNotes] = useState('');

  const { data: events = [], isLoading } = useSecurityEventsQuery({
    severity: severityFilter === 'all' ? undefined : severityFilter,
    status: statusFilter === 'all' ? undefined : statusFilter,
  });
  const { data: rules = [] } = useDetectionRulesQuery();
  const { investigateEvent, updateDetectionRule } = useSecurityMutations();

  const canManage = hasAnyPermission(['security.investigation.manage', 'security:write']);

  const handleTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!triaging) return;
    try {
      await investigateEvent.mutateAsync({ id: triaging.id, status: nextStatus, notes: notes.trim() || undefined });
      toast.success('Security incident status updated');
      setTriaging(null);
      setNotes('');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to update investigation');
    }
  };

  return (
    <SecurityLayoutShell
      title="Suspicious Activity & Detection Rules"
      subtitle="Review security anomaly alerts with severities and configure non-disruptive clinic thresholds."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="h-9 w-[160px] text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="informational">Informational</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[170px] text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Triage Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="false_positive">False Positive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Security Events */}
        <Card className="rounded-xs border-border shadow-xs">
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" /> Detected Security Events ({events.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-border">
            {isLoading ? (
              <LoadingState label="Loading security events..." className="py-10" />
            ) : events.length === 0 ? (
              <p className="text-xs text-muted-foreground p-6 text-center">No security events match current filters.</p>
            ) : (
              events.map((evt) => (
                <div key={evt.id} className="p-3.5 flex flex-wrap items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={evt.severity} />
                      <span className="font-semibold text-foreground">{formatSecurityClassificationLabel(evt.classification)}</span>
                      <StatusBadge status={evt.investigationStatus} />
                      {evt.sourceIp ? <Badge variant="outline" className="font-mono text-[10px]">{evt.sourceIp}</Badge> : null}
                    </div>
                    <p className="text-foreground">{evt.reason}</p>
                    {evt.recommendedAction ? (
                      <p className="text-[11px] text-muted-foreground">Recommended: {evt.recommendedAction}</p>
                    ) : null}
                    <p className="text-[11px] text-muted-foreground">
                      {evt.userFullName ? `User: ${evt.userFullName} • ` : ''}Detected {formatSecurityTimestamp(evt.createdAt)}
                      {evt.investigationNotes ? ` • Notes: ${evt.investigationNotes}` : ''}
                    </p>
                  </div>
                  {canManage ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setTriaging(evt);
                        setNextStatus(evt.investigationStatus);
                        setNotes(evt.investigationNotes || '');
                      }}
                      className="h-7 px-2.5 text-xs rounded-xs"
                    >
                      Investigate
                    </Button>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Configurable Detection Rules */}
        <Card className="rounded-xs border-border shadow-xs">
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" /> Detection Rules & Thresholds
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-border">
            {rules.map((rule) => (
              <div key={rule.ruleKey} className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{rule.name}</span>
                    <StatusBadge status={rule.severity} />
                  </div>
                  <p className="text-[11px] text-muted-foreground">{rule.description}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Threshold: <strong>{rule.threshold}</strong> event(s) per <strong>{rule.windowMinutes}m</strong> •
                    Auto-block: <strong>{rule.autoBlockEnabled ? `Enabled (${rule.blockDurationMinutes}m)` : 'Alert Only'}</strong>
                  </p>
                </div>

                {canManage ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Label className="text-[11px]">Threshold</Label>
                      <Input
                        type="number"
                        min={1}
                        max={200}
                        defaultValue={rule.threshold}
                        onBlur={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (val && val !== rule.threshold) {
                            void updateDetectionRule
                              .mutateAsync({ ruleKey: rule.ruleKey, payload: { threshold: val } })
                              .then(() => toast.success(`Updated threshold for ${rule.name}`));
                          }
                        }}
                        className="h-7 w-16 text-xs rounded-xs"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground">Auto-Block</span>
                      <Switch
                        checked={rule.autoBlockEnabled}
                        onCheckedChange={(c) =>
                          void updateDetectionRule
                            .mutateAsync({ ruleKey: rule.ruleKey, payload: { autoBlockEnabled: c } })
                            .then(() => toast.success(c ? 'Auto-block opted in' : 'Switched to alert-only'))
                        }
                      />
                    </div>
                    <Switch
                      checked={rule.isEnabled}
                      onCheckedChange={(c) =>
                        void updateDetectionRule
                          .mutateAsync({ ruleKey: rule.ruleKey, payload: { isEnabled: c } })
                          .then(() => toast.success(c ? 'Rule enabled' : 'Rule disabled'))
                      }
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Modal isOpen={Boolean(triaging)} onClose={() => setTriaging(null)} title="Investigate Security Event" className="sm:max-w-md">
        <form onSubmit={handleTriage} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Investigation Status</Label>
            <Select value={nextStatus} onValueChange={(v) => setNextStatus(v as InvestigationStatus)}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="false_positive">False Positive (Clinic NAT / Normal Shift)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="triage-notes" className="text-xs font-semibold">Findings & Notes</Label>
            <Textarea id="triage-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Verified with staff member, revoked token, or false positive..." className="text-xs rounded-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={() => setTriaging(null)} className="rounded-xs text-xs">Cancel</Button>
            <Button type="submit" size="sm" disabled={investigateEvent.isPending} className="rounded-xs text-xs">
              {investigateEvent.isPending ? <Spinner className="h-3.5 w-3.5 mr-1" /> : null} Save Investigation
            </Button>
          </div>
        </form>
      </Modal>
    </SecurityLayoutShell>
  );
};
