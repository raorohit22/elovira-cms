/**
 * @fileoverview Administration -> Security Center Secondary Navigation Shell
 * @module features/security/components/SecurityLayoutShell
 */

import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatedIcon, type EloviraIconKey } from '@elovira/ui/icons';
import { usePermissions } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';

interface SecurityNavTab {
  id: string;
  label: string;
  path: string;
  iconKey: EloviraIconKey;
  requiredPermissions: readonly string[];
}

const SECURITY_NAV_TABS: readonly SecurityNavTab[] = [
  { id: 'overview', label: 'Security Overview', path: '/security/overview', iconKey: 'dashboard', requiredPermissions: ['security.dashboard.read', 'security:read'] },
  { id: 'users', label: 'User Activity', path: '/security/users', iconKey: 'users', requiredPermissions: ['security.users.read', 'security:read'] },
  { id: 'ip', label: 'IP Access Control', path: '/security/ip-access-control', iconKey: 'globe', requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'] },
  { id: 'networks', label: 'Trusted Networks', path: '/security/trusted-networks', iconKey: 'network', requiredPermissions: ['security.network.read', 'security:read'] },
  { id: 'devices', label: 'Device Management', path: '/security/devices', iconKey: 'assets', requiredPermissions: ['security.devices.read', 'security:read'] },
  { id: 'policies', label: 'Access Policies', path: '/security/policies', iconKey: 'roles', requiredPermissions: ['security.policy.read', 'security:read'] },
  { id: 'events', label: 'Suspicious Activity', path: '/security/suspicious-activity', iconKey: 'critical_alerts', requiredPermissions: ['security.events.read', 'security:read'] },
  { id: 'audit', label: 'Security Audit Logs', path: '/security/audit', iconKey: 'history', requiredPermissions: ['security.audit.read', 'security:read'] },
];

export const SecurityLayoutShell: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, children }) => {
  const { pathname } = useLocation();
  const { hasAnyPermission } = usePermissions();

  const visibleTabs = useMemo(
    () => SECURITY_NAV_TABS.filter((tab) => hasAnyPermission(tab.requiredPermissions)),
    [hasAnyPermission],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle ? <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>

      <nav aria-label="Security Center Sections" className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {visibleTabs.map((tab) => {
          const active = pathname === tab.path;
          return (
            <Link
              key={tab.id}
              to={tab.path}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs border transition-colors',
                active
                  ? 'bg-primary/10 text-primary border-primary/40 font-semibold shadow-xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-accent/60',
              )}
            >
              <AnimatedIcon name={tab.iconKey} size={18} active={active} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <div>{children}</div>
    </div>
  );
};
