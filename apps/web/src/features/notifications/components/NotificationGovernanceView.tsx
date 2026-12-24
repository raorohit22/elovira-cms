/**
 * @fileoverview Admin Notification Governance Console (/notification-governance-settings)
 * @module features/notifications/components/NotificationGovernanceView
 */

import { useState } from 'react';
import { Link } from 'react-router';
import { RefreshCw, RotateCcw, Shield, Wrench } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@elovira/ui';
import type {
  NotificationDeliveryStatus,
  NotificationPriority,
  NotificationRetentionPolicy,
} from '@elovira/contracts';
import { PageHeader } from '@/components/common/PageHeader';
import { useServerDraft } from '@/hooks/useServerDraft';
import { usePermissions } from '@/hooks/use-permissions';
import {
  useNotificationDeliveries,
  useNotificationRetentionPolicy,
  useNotificationRules,
  useRetryNotificationDelivery,
  useUpdateNotificationRetentionPolicy,
  useUpdateNotificationRule,
} from '@/lib/hooks/use-notifications-live';
import { formatFullNotificationTimestamp } from '../utils/notification-presentation';

const EMPTY_RETENTION: NotificationRetentionPolicy = {
  readRetentionDays: 90,
  archivedRetentionDays: 180,
  dismissedRetentionDays: 30,
  deliveryLogRetentionDays: 90,
};

export function NotificationGovernanceView() {
  const { hasAnyPermission } = usePermissions();
  const canManageRules = hasAnyPermission(['notifications:rules:manage', 'notifications:manage']);
  const canRetry = hasAnyPermission(['notifications:delivery:retry', 'notifications:manage']);

  const [statusFilter, setStatusFilter] = useState<NotificationDeliveryStatus | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState('all');

  const { data: rules = [], isLoading: loadingRules } = useNotificationRules();
  const updateRule = useUpdateNotificationRule();

  const { data: deliveries = [], isLoading: loadingLogs, refetch: refetchLogs } =
    useNotificationDeliveries({ status: statusFilter, channel: channelFilter, limit: 100 });
  const retryDelivery = useRetryNotificationDelivery();

  const { data: retentionServer = EMPTY_RETENTION } = useNotificationRetentionPolicy();
  const updateRetention = useUpdateNotificationRetentionPolicy();
  const [retentionDraft, setRetentionDraft] = useServerDraft(retentionServer, retentionServer);

  const handleToggleRule = async (eventKey: string, nextEnabled: boolean) => {
    try {
      await updateRule.mutateAsync({ eventKey, patch: { isEnabled: nextEnabled } });
      toast.success(`Updated rule ${eventKey}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update rule');
    }
  };

  const handleRulePriority = async (eventKey: string, defaultPriority: NotificationPriority) => {
    try {
      await updateRule.mutateAsync({ eventKey, patch: { defaultPriority } });
      toast.success(`Updated priority for ${eventKey}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update priority');
    }
  };

  const handleRetryLog = async (logId: string) => {
    try {
      const res = await retryDelivery.mutateAsync(logId);
      if (res.status === 'DELIVERED') {
        toast.success('Notification delivery retry succeeded');
      } else {
        toast.error(res.errorMessage || 'Retry failed');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Retry failed');
    }
  };

  const handleSaveRetention = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateRetention.mutateAsync(retentionDraft);
      toast.success('Retention policy updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save retention policy');
    }
  };

  return (
    <div className="space-y-[var(--density-section-gap,0.75rem)]">
      <PageHeader
        title="Notification Governance & Monitoring"
        breadcrumb={[
          { title: 'Home', path: '/' },
          { title: 'Notification Governance' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" asChild>
              <Link to="/email-templates-settings">Email Templates</Link>
            </Button>
            <Button type="button" size="sm" variant="outline" asChild>
              <Link to="/sms-templates-settings">SMS Templates</Link>
            </Button>
            <Button type="button" size="sm" variant="outline" asChild>
              <Link to="/email-settings">Gateways</Link>
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="rules">
        <TabsList>
          <TabsTrigger value="rules">Event Rules ({rules.length})</TabsTrigger>
          <TabsTrigger value="deliveries">Delivery Logs</TabsTrigger>
          <TabsTrigger value="retention">Retention Policy</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="mt-3">
          <Card className="border-border shadow-xs overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" /> Event Routing & Escalation Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              {loadingRules ? (
                <div className="p-4 space-y-2">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event / Rule</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Default Priority</TableHead>
                      <TableHead>Target Strategy</TableHead>
                      <TableHead>Cooldown</TableHead>
                      <TableHead className="text-right">Enabled</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rules.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell>
                          <p className="text-xs font-semibold text-foreground">{rule.title}</p>
                          <p className="text-[11px] font-mono text-muted-foreground">{rule.eventKey}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[11px] capitalize">
                            {rule.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={rule.defaultPriority}
                            disabled={!canManageRules || updateRule.isPending}
                            onValueChange={(val) =>
                              void handleRulePriority(rule.eventKey, val as NotificationPriority)
                            }
                          >
                            <SelectTrigger className="w-[110px] h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="critical">Critical</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="normal">Normal</SelectItem>
                              <SelectItem value="low">Low</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          <span className="capitalize">{rule.targetStrategy.replace(/_/g, ' ')}</span>
                          {rule.targetRoles.length > 0 && (
                            <span className="block text-[11px]">
                              {rule.targetRoles.length} target role(s)
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {rule.cooldownSeconds > 0 ? `${rule.cooldownSeconds}s` : 'None'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Switch
                            checked={rule.isEnabled}
                            disabled={!canManageRules || updateRule.isPending}
                            onCheckedChange={(checked) => void handleToggleRule(rule.eventKey, checked)}
                            aria-label={`Toggle rule ${rule.title}`}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deliveries" className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as NotificationDeliveryStatus | 'all')}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                  <SelectItem value="QUEUED">Queued</SelectItem>
                  <SelectItem value="SKIPPED">Skipped</SelectItem>
                </SelectContent>
              </Select>
              <Select value={channelFilter} onValueChange={setChannelFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Channel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Channels</SelectItem>
                  <SelectItem value="IN_APP">In-App</SelectItem>
                  <SelectItem value="EMAIL">Email</SelectItem>
                  <SelectItem value="SMS">SMS</SelectItem>
                  <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="button" variant="outline" size="xs" onClick={() => void refetchLogs()}>
              <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
            </Button>
          </div>

          <Card className="border-border shadow-xs overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              {loadingLogs ? (
                <div className="p-4 space-y-2">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Channel / Provider</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Attempts / Error</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deliveries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-xs text-muted-foreground py-6">
                          No delivery log entries match the current filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      deliveries.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-xs whitespace-nowrap">
                            {formatFullNotificationTimestamp(log.createdAt)}
                          </TableCell>
                          <TableCell className="text-xs">
                            <Badge variant="outline" className="text-[10px] mr-1">
                              {log.channel}
                            </Badge>
                            <span className="text-muted-foreground">{log.provider}</span>
                          </TableCell>
                          <TableCell className="text-xs font-mono">{log.recipient}</TableCell>
                          <TableCell>
                            <StatusBadge status={log.status} />
                          </TableCell>
                          <TableCell className="text-xs max-w-[240px] truncate text-muted-foreground">
                            {log.errorMessage ? (
                              <span className="text-danger">{log.errorMessage}</span>
                            ) : (
                              `Attempts: ${log.attempts}`
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {log.status === 'FAILED' &&
                              ['EMAIL', 'SMS', 'WHATSAPP'].includes(log.channel.toUpperCase()) && (
                                <Button
                                  type="button"
                                  size="xs"
                                  variant="outline"
                                  disabled={!canRetry || retryDelivery.isPending}
                                  onClick={() => void handleRetryLog(log.id)}
                                >
                                  <RotateCcw className="h-3 w-3 mr-1" /> Retry
                                </Button>
                              )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="mt-3">
          <Card className="border-border shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Wrench className="h-4 w-4 text-primary" /> Inbox & Audit Retention Policies (Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveRetention} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="ret-read" className="text-xs">Read Notifications</Label>
                    <Input
                      id="ret-read"
                      type="number"
                      min={7}
                      max={3650}
                      disabled={!canManageRules}
                      value={retentionDraft.readRetentionDays}
                      onChange={(e) =>
                        setRetentionDraft((p) => ({ ...p, readRetentionDays: Number(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="ret-arch" className="text-xs">Archived Notifications</Label>
                    <Input
                      id="ret-arch"
                      type="number"
                      min={7}
                      max={3650}
                      disabled={!canManageRules}
                      value={retentionDraft.archivedRetentionDays}
                      onChange={(e) =>
                        setRetentionDraft((p) => ({ ...p, archivedRetentionDays: Number(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="ret-dism" className="text-xs">Dismissed Notifications</Label>
                    <Input
                      id="ret-dism"
                      type="number"
                      min={1}
                      max={3650}
                      disabled={!canManageRules}
                      value={retentionDraft.dismissedRetentionDays}
                      onChange={(e) =>
                        setRetentionDraft((p) => ({ ...p, dismissedRetentionDays: Number(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="ret-logs" className="text-xs">Delivery Audit Logs</Label>
                    <Input
                      id="ret-logs"
                      type="number"
                      min={7}
                      max={3650}
                      disabled={!canManageRules}
                      value={retentionDraft.deliveryLogRetentionDays}
                      onChange={(e) =>
                        setRetentionDraft((p) => ({ ...p, deliveryLogRetentionDays: Number(e.target.value) }))
                      }
                    />
                  </div>
                </div>

                {canManageRules && (
                  <Button type="submit" size="sm" disabled={updateRetention.isPending}>
                    {updateRetention.isPending ? 'Saving...' : 'Save Retention Policy'}
                  </Button>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
