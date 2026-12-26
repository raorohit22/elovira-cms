/**
 * @fileoverview Lightweight Header Organization, Clinic Branch & Locale Dropdown Menus
 * @module components/layout/HeaderScopeSelectors
 */

import { useQuery } from '@tanstack/react-query';
import { Building2, Check, ChevronDown, Globe, MapPin } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useEnterpriseContext } from '@/store/enterprise-context';

interface LocaleOption {
  readonly code: string;
  readonly shortLabel: string;
  readonly label: string;
}

const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { code: 'en-US', shortLabel: 'EN', label: 'English (US)' },
  { code: 'es-ES', shortLabel: 'ES', label: 'Español (ES)' },
  { code: 'ar-SA', shortLabel: 'AR', label: 'العربية (RTL)' },
];

/** Renders lightweight header dropdown menus for organization, clinic branch, and language selection. */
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
  const activeBranchObj = authorizedBranches.find((b) => b.id === activeBranchValue);
  const activeBranchLabel = activeBranchObj?.name || 'All Branches';
  const activeTenantObj = availableTenants.find((t) => t.tenantId === user?.tenantId);
  const activeLocaleOption = LOCALE_OPTIONS.find((l) => l.code === activeLocale) ?? LOCALE_OPTIONS[0];

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    setAuthBranchId(branchId || null);
  };

  const handleTenantChange = async (tenantId: string) => {
    await switchTenant(tenantId);
    setSelectedBranchId('');
    await bootstrapEnterpriseContext();
  };

  const triggerBtnClass =
    'group h-[var(--density-control-h-sm,1.75rem)] gap-1.5 rounded-md border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] px-2 text-xs font-medium text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors';

  return (
    <div className="hidden md:flex items-center gap-1.5 shrink-0">
      {availableTenants.length > 1 && user && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Active Organization"
              data-testid="header-tenant-dropdown"
              className={cn(triggerBtnClass, 'max-w-[150px]')}
            >
              <Building2 className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] group-hover:text-current shrink-0 transition-colors" />
              <span className="truncate">{activeTenantObj?.tenantName || user.tenantId}</span>
              <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[200px]">
            <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Organization
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {availableTenants.map((t) => {
              const selected = t.tenantId === user.tenantId;
              return (
                <DropdownMenuItem
                  key={t.tenantId}
                  onSelect={() => void handleTenantChange(t.tenantId)}
                  className="flex items-center justify-between gap-2 text-xs cursor-pointer"
                >
                  <span className="truncate">{t.tenantName || t.tenantId}</span>
                  {selected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {authorizedBranches.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Active Branch"
              data-testid="header-branch-dropdown"
              data-title={activeBranchLabel}
              className={cn(triggerBtnClass, 'max-w-[148px]')}
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] group-hover:text-current shrink-0 transition-colors" />
              <span className="truncate">{activeBranchLabel}</span>
              <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[210px]">
            <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Clinic Branch
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {canAccessAllBranches && (
              <DropdownMenuItem
                onSelect={() => handleBranchChange('')}
                className="flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <span>All Branches</span>
                {!activeBranchValue && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
              </DropdownMenuItem>
            )}
            {authorizedBranches.map((b) => {
              const selected = b.id === activeBranchValue;
              return (
                <DropdownMenuItem
                  key={b.id}
                  onSelect={() => handleBranchChange(b.id)}
                  className="flex items-center justify-between gap-2 text-xs cursor-pointer"
                >
                  <span className="truncate">{b.name}</span>
                  {selected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Language"
            data-testid="header-language-dropdown"
            data-title={`Language: ${activeLocaleOption.label}`}
            className={triggerBtnClass}
          >
            <Globe className="h-3.5 w-3.5 text-[var(--topbar-accent-icon)] group-hover:text-current shrink-0 transition-colors" />
            <span>{activeLocaleOption.shortLabel}</span>
            <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[170px]">
          <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Interface Language
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {LOCALE_OPTIONS.map((option) => {
            const selected = option.code === activeLocaleOption.code;
            return (
              <DropdownMenuItem
                key={option.code}
                onSelect={() => void setActiveLocale(option.code)}
                className="flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <span>{option.label}</span>
                {selected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
