/**
 * @fileoverview Administration -> Security Center Secondary Navigation Shell
 * @module features/security/components/SecurityLayoutShell
 */

import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Activity,
  FileSearch,
  Globe,
  Laptop,
  Lock,
  Network,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { usePermissions } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';

interface SecurityNavTab {
  id: string;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredPermissions: readonly string[];
}

const SECURITY_NAV_TABS: readonly SecurityNavTab[] = [
  { id: 'overview', label: 'Security Overview', path: '/security/overview', icon: ShieldCheck, requiredPermissions: ['security.dashboard.read', 'security:read'] },
  { id: 'users', label: 'User Activity', path: '/security/users', icon: Activity, requiredPermissions: ['security.users.read', 'security:read'] },
  { id: 'ip', label: 'IP Access Control', path: '/security/ip-access-control', icon: Lock, requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'] },
  { id: 'networks', label: 'Trusted Networks', path: '/security/trusted-networks', icon: Network, requiredPermissions: ['security.network.read', 'security:read'] },
  { id: 'devices', label: 'Device Management', path: '/security/devices', icon: Laptop, requiredPermissions: ['security.devices.read', 'security:read'] },
  { id: 'policies', label: 'Access Policies', path: '/security/policies', icon: Globe, requiredPermissions: ['security.policy.read', 'security:read'] },
  { id: 'events', label: 'Suspicious Activity', path: '/security/suspicious-activity', icon: ShieldAlert, requiredPermissions: ['security.events.read', 'security:read'] },
  { id: 'audit', label: 'Security Audit Logs', path: '/security/audit', icon: FileSearch, requiredPermissions: ['security.audit.read', 'security:read'] },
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
          const Icon = tab.icon;
          const active = pathname === tab.path;
          return (
            <Link
              key={tab.id}
              to={tab.path}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs border transition-colors',
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-accent/60',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <div>{children}</div>
    </div>
  );
};
