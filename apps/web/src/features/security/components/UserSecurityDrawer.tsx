/**
 * @fileoverview Slide-Over User Security Profile, IP History, Sessions & Controls Drawer
 * @module features/security/components/UserSecurityDrawer
 */

import React, { useState } from 'react';
import { resolveRoleTokensToNames } from '@/lib/role-display';
import { formatSecurityEventTypeLabel } from '@/lib/display-labels';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Laptop,
  LogOut,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Input,
  LoadingState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import {
  useSecurityMutations,
  useUserActivityQuery,
  useUserSecurityProfileQuery,
} from '../hooks/useSecurityCenter';
import { formatSecurityTimestamp } from '../utils/ip-validation';
import { IpBlockModal } from './IpBlockModal';
import { UserAccountControlsTab } from './UserAccountControlsTab';

export const UserSecurityDrawer: React.FC<{
  userId: string | null;
  onClose: () => void;
}> = ({ userId, onClose }) => {
  const { hasAnyPermission } = usePermissions();
  const { data: profile, isLoading } = useUserSecurityProfileQuery(userId);
  const { trustDevice, removeDevice, revokeSession } = useSecurityMutations();

  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ipFilter, setIpFilter] = useState('');
  const [blockModalIp, setBlockModalIp] = useState<string | null>(null);

  const { data: activityData } = useUserActivityQuery(userId, {
    eventType: eventTypeFilter === 'all' ? undefined : eventTypeFilter,
    status: statusFilter === 'all' ? undefined : statusFilter,
    ipAddress: ipFilter.trim() || undefined,
    limit: 50,
  });

  const canManageDevices = hasAnyPermission(['security.devices.manage', 'security:write']);
  const canRevokeSessions = hasAnyPermission(['security.sessions.revoke', 'security:write']);
  const canBlockIp = hasAnyPermission(['security.ip.block', 'security:write']);

  const initials = (profile?.user.fullName || 'U')
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Sheet open={Boolean(userId)} onOpenChange={(open) => !open && onClose()}>
        <SheetContent side="right" className="w-full sm:max-w-3xl overflow-y-auto p-5 space-y-5">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-base">User Security & IP Investigation Profile</SheetTitle>
            <SheetDescription className="text-xs">
              Inspect identity, active sessions, registered devices, IP history, and restriction controls.
            </SheetDescription>
          </SheetHeader>

          {isLoading || !profile ? (
            <LoadingState label="Loading user security profile..." className="py-12" />
          ) : (
            <div className="space-y-5">
              {/* Identity Summary */}
              <div className="p-4 rounded-xs border border-border bg-card flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-12 w-12 border border-border">
                    {profile.user.avatarUrl ? <AvatarImage src={profile.user.avatarUrl} alt={profile.user.fullName} /> : null}
                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">{initials}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-foreground">{profile.user.fullName}</h3>
                      <StatusBadge status={profile.user.accountStatus} />
                      {profile.user.mustChangePassword ? <Badge variant="warning">Password Reset Required</Badge> : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {profile.user.email}
                      {profile.user.username ? ` (@${profile.user.username})` : ''}
                      {profile.user.employeeId ? ` • Emp ID: ${profile.user.employeeId}` : ''}
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                      {profile.user.designation ? <span>{profile.user.designation}</span> : null}
                      {profile.user.departmentName ? <span>• {profile.user.departmentName}</span> : null}
                      {profile.user.branchName ? <span>• {profile.user.branchName}</span> : null}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {resolveRoleTokensToNames(profile.user.roles).map((r) => (
                        <Badge key={r} variant="secondary" className="text-[10px] rounded-xs">
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-right text-[11px] text-muted-foreground space-y-1">
                  <div>Last Login: <span className="font-medium text-foreground">{formatSecurityTimestamp(profile.user.lastLoginAt)}</span></div>
                  <div>Last Active: <span className="font-medium text-foreground">{formatSecurityTimestamp(profile.user.lastActiveAt)}</span></div>
                  <div className="font-mono">
                    Current IP: <span className="font-semibold text-foreground">{profile.user.currentIp || profile.user.lastKnownIp || 'Unavailable'}</span>
                  </div>
                </div>
              </div>

              {profile.user.sharedIpUserCount > 1 ? (
                <Alert className="rounded-xs border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-xs">
                    Shared Clinic Network Notice: <strong>{profile.user.sharedIpUserCount}</strong> users share{' '}
                    <code>{profile.user.lastKnownIp}</code>. Prefer account suspension or session revocation unless blocking the entire gateway.
                  </AlertDescription>
                </Alert>
              ) : null}

              <Tabs defaultValue="network" className="w-full">
                <TabsList className="grid grid-cols-4 w-full rounded-xs">
                  <TabsTrigger value="network" className="text-xs">Network & IPs</TabsTrigger>
                  <TabsTrigger value="activity" className="text-xs">Activity Timeline</TabsTrigger>
                  <TabsTrigger value="sessions" className="text-xs">Sessions & Devices</TabsTrigger>
                  <TabsTrigger value="controls" className="text-xs">Account Controls</TabsTrigger>
                </TabsList>

                <TabsContent value="network" className="space-y-3 pt-3">
                  {profile.ipHistory.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-6 text-center">No IP history recorded yet for this user.</p>
                  ) : (
                    <div className="divide-y divide-border border border-border rounded-xs">
                      {profile.ipHistory.map((ip) => (
                        <div key={ip.ipAddress} className="p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Globe className="h-3.5 w-3.5 text-primary" />
                              <span className="font-mono font-semibold text-foreground">{ip.ipAddress}</span>
                              <Badge variant="outline" className="text-[10px]">IPv{ip.ipVersion}</Badge>
                              {ip.isBlocked ? <StatusBadge status="Blocked" /> : null}
                              {ip.sharedUsersCount > 1 ? (
                                <Badge variant="warning" className="text-[10px]">
                                  Shared by {ip.sharedUsersCount} users
                                </Badge>
                              ) : null}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Location: {[ip.city, ip.region, ip.country].filter(Boolean).join(', ') || 'Unavailable'} •
                              RDNS: {ip.reverseDns || 'Unavailable'} • ASN: {ip.asn || 'Unavailable'} • Events: {ip.eventCount}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              First seen {formatSecurityTimestamp(ip.firstSeenAt)} • Last seen {formatSecurityTimestamp(ip.lastSeenAt)}
                            </p>
                          </div>
                          {canBlockIp && !ip.isBlocked ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setBlockModalIp(ip.ipAddress)}
                              className="rounded-xs text-xs text-rose-600"
                            >
                              <ShieldAlert className="h-3.5 w-3.5 mr-1" />
                              Block IP
                            </Button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="activity" className="space-y-3 pt-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
                      <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue placeholder="Event Type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Event Types</SelectItem>
                        <SelectItem value="login_success">Login Success</SelectItem>
                        <SelectItem value="login_failed">Login Failed</SelectItem>
                        <SelectItem value="logout">Logout</SelectItem>
                        <SelectItem value="fast_lock">Fast Lock</SelectItem>
                        <SelectItem value="ip_blocked_attempt">Blocked IP Attempt</SelectItem>
                        <SelectItem value="account_restricted">Account Restriction</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="failure">Failure</SelectItem>
                        <SelectItem value="blocked">Blocked</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      value={ipFilter}
                      onChange={(e) => setIpFilter(e.target.value)}
                      placeholder="Filter IP address..."
                      className="h-8 text-xs font-mono rounded-xs"
                    />
                  </div>

                  <div className="divide-y divide-border border border-border rounded-xs max-h-96 overflow-y-auto">
                    {(activityData?.items || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground p-6 text-center">No matching authentication events.</p>
                    ) : (
                      (activityData?.items || []).map((evt) => (
                        <div key={evt.id} className="p-2.5 text-xs flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">{formatSecurityEventTypeLabel(evt.eventType)}</span>
                              <StatusBadge status={evt.status} />
                              {evt.isSuspicious ? <Badge variant="warning" className="text-[10px]">Risk {evt.riskScore}</Badge> : null}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              IP <code className="font-mono">{evt.ipAddress}</code> (IPv{evt.ipVersion}) •{' '}
                              {[evt.browserName, evt.osName, evt.deviceType].filter(Boolean).join(' / ') || 'Unknown Client'}
                              {evt.failureReason ? ` • ${evt.failureReason}` : ''}
                            </p>
                          </div>
                          <span className="text-[11px] text-muted-foreground">{formatSecurityTimestamp(evt.createdAt)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="sessions" className="space-y-4 pt-3">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase text-muted-foreground">
                      Active Sessions ({profile.activeSessions.length})
                    </h4>
                    <div className="divide-y divide-border border border-border rounded-xs">
                      {profile.activeSessions.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-4 text-center">No active sessions.</p>
                      ) : (
                        profile.activeSessions.map((s) => (
                          <div key={s.id} className="p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-semibold">{s.ipAddress || 'Unknown IP'}</span>
                                {s.isLocked ? <StatusBadge status="Locked" /> : <StatusBadge status="Active" />}
                              </div>
                              <p className="text-[11px] text-muted-foreground truncate max-w-md">{s.userAgent || 'Standard Session'}</p>
                              <p className="text-[11px] text-muted-foreground">
                                Last activity: {formatSecurityTimestamp(s.lastActivityAt)}
                              </p>
                            </div>
                            {canRevokeSessions ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  void revokeSession.mutateAsync({ sid: s.id }).then(() => toast.success('Session revoked'))
                                }
                                className="rounded-xs text-xs text-rose-600"
                              >
                                <LogOut className="h-3.5 w-3.5 mr-1" />
                                Revoke
                              </Button>
                            ) : null}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase text-muted-foreground">
                      Registered Devices & Browsers ({profile.devices.length})
                    </h4>
                    <div className="divide-y divide-border border border-border rounded-xs">
                      {profile.devices.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-4 text-center">No devices recorded.</p>
                      ) : (
                        profile.devices.map((d) => (
                          <div key={d.id} className="p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <Laptop className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="font-semibold">{d.deviceName || `${d.browserName || 'Browser'} on ${d.osName || 'OS'}`}</span>
                                <StatusBadge status={d.trusted ? 'Trusted' : 'Untrusted'} />
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                Last IP <code className="font-mono">{d.ipAddress}</code> • Seen {formatSecurityTimestamp(d.lastActiveAt)}
                              </p>
                            </div>
                            {canManageDevices ? (
                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    void trustDevice
                                      .mutateAsync({ id: d.id, trusted: !d.trusted })
                                      .then(() => toast.success(d.trusted ? 'Device marked untrusted' : 'Device marked trusted'))
                                  }
                                  className="rounded-xs text-xs"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                  {d.trusted ? 'Untrust' : 'Trust'}
                                </Button>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  aria-label="Remove device"
                                  onClick={() =>
                                    void removeDevice.mutateAsync(d.id).then(() => toast.success('Device removed'))
                                  }
                                  className="text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            ) : null}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="controls" className="pt-3">
                  <UserAccountControlsTab profile={profile} onBlockCurrentIp={(ip) => setBlockModalIp(ip)} />
                </TabsContent>
              </Tabs>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <IpBlockModal
        open={Boolean(blockModalIp)}
        onClose={() => setBlockModalIp(null)}
        defaultIp={blockModalIp || ''}
        targetUserId={profile?.user.id}
        targetLabel={profile ? `${profile.user.fullName} (${profile.user.email})` : undefined}
      />
    </>
  );
};
