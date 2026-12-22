/**
 * @fileoverview Administration -> Security Overview Dashboard (100% SQL-Backed Telemetry)
 * @module features/security/views/SecurityOverviewView
 */

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Globe,
  Laptop,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, LoadingState, StatusBadge } from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useSecurityDashboardQuery } from '../hooks/useSecurityCenter';
import { formatSecurityClassificationLabel, formatSecurityScopeLabel } from '@/lib/display-labels';
import { IpBlockModal } from '../components/IpBlockModal';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { formatSecurityTimestamp } from '../utils/ip-validation';

export const SecurityOverviewView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const { data, isLoading } = useSecurityDashboardQuery();
  const [quickBlockIp, setQuickBlockIp] = useState<string | null>(null);
  const canBlockIp = hasAnyPermission(['security.ip.block', 'security:write']);

  const metrics = data?.metrics;

  const cards = [
    { label: 'Active Users', value: metrics?.totalActiveUsers ?? 0, icon: Users, tone: 'text-primary' },
    { label: 'Active Sessions', value: metrics?.activeSessions ?? 0, icon: Activity, tone: 'text-emerald-600' },
    { label: 'Unique IPs (30d)', value: metrics?.uniqueIpAddresses ?? 0, icon: Globe, tone: 'text-sky-600' },
    { label: 'Logins Today', value: metrics?.successfulLoginsToday ?? 0, icon: ShieldCheck, tone: 'text-emerald-600' },
    { label: 'Failed Logins Today', value: metrics?.failedLoginsToday ?? 0, icon: AlertTriangle, tone: 'text-amber-600' },
    { label: 'Blocked IP Rules', value: metrics?.blockedIpRules ?? 0, icon: Lock, tone: 'text-rose-600' },
    { label: 'Open Suspicious Events', value: metrics?.suspiciousEventsOpen ?? 0, icon: ShieldAlert, tone: 'text-rose-600' },
    { label: 'Untrusted Devices', value: metrics?.untrustedDevices ?? 0, icon: Laptop, tone: 'text-amber-600' },
  ];

  return (
    <SecurityLayoutShell
      title="Security Operations Overview"
      subtitle="Live authentication telemetry, blocked IP enforcement, suspicious activity, and active user restrictions."
    >
      {isLoading || !data ? (
        <LoadingState label="Loading live security telemetry..." className="py-12" />
      ) : (
        <div className="space-y-5">
          {/* Metric KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.label} className="rounded-xs border-border shadow-xs">
                  <CardContent className="p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground">{c.label}</p>
                      <p className="text-xl font-bold text-foreground mt-0.5">{c.value}</p>
                    </div>
                    <Icon className={`h-5 w-5 ${c.tone} opacity-80`} />
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top IP Activity */}
            <Card className="rounded-xs border-border shadow-xs">
              <CardHeader className="pb-2 border-b border-border">
                <CardTitle className="text-sm font-semibold">Top IP Activity (30 Days)</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {data.topIpActivity.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-6 text-center">No IP login activity recorded yet.</p>
                ) : (
                  data.topIpActivity.map((item) => (
                    <div key={item.ipAddress} className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-foreground">{item.ipAddress}</span>
                          {item.isBlocked ? <StatusBadge status="Blocked" /> : null}
                          {item.distinctUsers > 1 ? (
                            <Badge variant="outline" className="text-[10px]">
                              {item.distinctUsers} shared users
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {item.eventCount} events ({item.failedCount} failed) • Last seen {formatSecurityTimestamp(item.lastSeenAt)}
                        </p>
                      </div>
                      {canBlockIp && !item.isBlocked ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setQuickBlockIp(item.ipAddress)}
                          className="h-7 px-2.5 text-xs text-rose-600 rounded-xs"
                        >
                          Block IP
                        </Button>
                      ) : null}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Recent Security & Suspicious Events */}
            <Card className="rounded-xs border-border shadow-xs">
              <CardHeader className="pb-2 border-b border-border">
                <CardTitle className="text-sm font-semibold">Recent Security Events & Anomalies</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {data.recentSecurityEvents.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-6 text-center">No suspicious events detected.</p>
                ) : (
                  data.recentSecurityEvents.slice(0, 8).map((evt) => (
                    <div key={evt.id} className="p-3 flex items-start justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={evt.severity} />
                          <span className="font-semibold text-foreground">{formatSecurityClassificationLabel(evt.classification)}</span>
                          <StatusBadge status={evt.investigationStatus} />
                        </div>
                        <p className="text-[11px] text-muted-foreground">{evt.reason}</p>
                      </div>
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                        {formatSecurityTimestamp(evt.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Active IP Restrictions & Recently Suspended Accounts */}
            <Card className="rounded-xs border-border shadow-xs">
              <CardHeader className="pb-2 border-b border-border">
                <CardTitle className="text-sm font-semibold">Active IP Restrictions</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {data.activeRestrictions.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-6 text-center">No active IP rules configured.</p>
                ) : (
                  data.activeRestrictions.slice(0, 8).map((rule) => (
                    <div key={rule.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold">{rule.cidr}</span>
                          <StatusBadge status={rule.action === 'block' ? 'Blocked' : 'Allowed'} />
                          <Badge variant="outline" className="text-[10px]">{formatSecurityScopeLabel(rule.scope)}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{rule.reason}</p>
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {rule.expiresAt ? `Exp: ${formatSecurityTimestamp(rule.expiresAt)}` : 'Permanent'}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Locations & Suspended Accounts */}
            <Card className="rounded-xs border-border shadow-xs">
              <CardHeader className="pb-2 border-b border-border">
                <CardTitle className="text-sm font-semibold">Suspended Users & Observed Locations</CardTitle>
              </CardHeader>
              <CardContent className="p-3 space-y-3 text-xs">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted-foreground mb-1.5">
                    Restricted Accounts ({data.recentlyBlockedUsers.length})
                  </p>
                  {data.recentlyBlockedUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">All organization accounts active.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {data.recentlyBlockedUsers.slice(0, 5).map((u) => (
                        <div key={u.userId} className="flex items-center justify-between gap-2 border border-border rounded-xs p-2">
                          <div>
                            <p className="font-semibold text-foreground">{u.fullName}</p>
                            <p className="text-[11px] text-muted-foreground">{u.statusReason || u.email}</p>
                          </div>
                          <StatusBadge status={u.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {data.recentLocations.length > 0 ? (
                  <div className="pt-2 border-t border-border">
                    <p className="text-[11px] font-semibold uppercase text-muted-foreground mb-1.5">Recent Login Locations</p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.recentLocations.map((loc) => (
                        <Badge key={`${loc.country}-${loc.city || ''}`} variant="outline" className="text-[11px]">
                          {[loc.city, loc.country].filter(Boolean).join(', ')} ({loc.eventCount})
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <IpBlockModal open={Boolean(quickBlockIp)} onClose={() => setQuickBlockIp(null)} defaultIp={quickBlockIp || ''} />
    </SecurityLayoutShell>
  );
};
