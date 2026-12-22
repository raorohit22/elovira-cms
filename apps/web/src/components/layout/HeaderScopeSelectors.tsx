/**
 * @fileoverview Header Tenant, Clinic Branch & Locale Switcher Controls
 * @module components/layout/HeaderScopeSelectors
 */

import { useQuery } from '@tanstack/react-query';
import { Building2, Globe, MapPin } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';
import { useEnterpriseContext } from '@/store/enterprise-context';

/** Renders organization, clinic branch, and language selectors inside the top command header. */
export function HeaderScopeSelectors() {
  const { activeLocale, setActiveLocale, selectedBranchId, setSelectedBranchId, bootstrapEnterpriseContext } =
    useEnterpriseContext();
  const { availableTenants, switchTenant, setSelectedBranchId: setAuthBranchId } = useAuthStore();
  const { user, hasPermission } = usePermissions();

  const canReadBranches = hasPermission('clinic:branches:read');
  const { data: branches = [] } = useQuery<Array<{ id: string; name: string; code: string }>>({
    queryKey: ['header-branches'],
    queryFn: () =>
      apiClient.get<Array<{ id: string; name: string; code: string }>>('/clinic/branches'),
    enabled: canReadBranches,
    staleTime: 60_000,
    retry: false,
  });

  const canAccessAllBranches = Boolean(
    user?.isSuperAdmin || !user?.allowedBranches || user.allowedBranches.includes('*'),
  );
  const authorizedBranches = canAccessAllBranches
    ? branches
    : branches.filter((b) => user!.allowedBranches!.includes(b.id));
  const activeBranchValue =
    selectedBranchId || (canAccessAllBranches ? '' : authorizedBranches[0]?.id || '');

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    setAuthBranchId(branchId || null);
  };

  const handleTenantChange = async (tenantId: string) => {
    await switchTenant(tenantId);
    setSelectedBranchId('');
    await bootstrapEnterpriseContext();
  };

  const triggerClass =
    'h-8 gap-1.5 rounded-xs border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] px-2 text-xs text-[var(--topbar-fg)] shadow-none hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)]';

  return (
    <div className="hidden md:flex items-center gap-2 mr-1">
      {availableTenants.length > 1 && user && (
        <Select value={user.tenantId} onValueChange={(v) => void handleTenantChange(v)}>
          <SelectTrigger
            size="sm"
            aria-label="Active Organization"
            className={`max-w-[165px] ${triggerClass}`}
          >
            <Building2 className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] shrink-0" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableTenants.map((t) => (
              <SelectItem key={t.tenantId} value={t.tenantId} className="text-xs">
                {t.tenantName || t.tenantId}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {authorizedBranches.length > 0 && (
        <Select
          value={activeBranchValue || '__all__'}
          onValueChange={(v) => handleBranchChange(v === '__all__' ? '' : v)}
        >
          <SelectTrigger
            size="sm"
            aria-label="Active Branch"
            className={`max-w-[165px] ${triggerClass}`}
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] shrink-0" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {canAccessAllBranches && (
              <SelectItem value="__all__" className="text-xs">
                All Branches
              </SelectItem>
            )}
            {authorizedBranches.map((b) => (
              <SelectItem key={b.id} value={b.id} className="text-xs">
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={activeLocale} onValueChange={(v) => void setActiveLocale(v)}>
        <SelectTrigger
          size="sm"
          aria-label="Language"
          className={`${triggerClass} w-[108px]`}
        >
          <Globe className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] shrink-0" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en-US" className="text-xs">EN</SelectItem>
          <SelectItem value="es-ES" className="text-xs">ES</SelectItem>
          <SelectItem value="ar-SA" className="text-xs">AR (RTL)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
