/**
 * @fileoverview Reusable Right-Side Enterprise Masters Navigation Drawer
 * @module features/masters/components/MastersDrawer
 */

import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  ChevronDown,
  ChevronRight,
  Database,
  ExternalLink,
  FolderTree,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { MasterRegistryCategoryGroup, MasterRegistryEntry, MasterRegistryResponse } from '@elovira/contracts';
import {
  Badge,
  Button,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  Skeleton,
} from '@elovira/ui';
import { cn } from '@/lib/utils';
import { filterMasterCategories } from '../utils/master-filter';
import { resolveMasterIcon } from '../utils/master-icon-map';

export interface MastersDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registry?: MasterRegistryResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

function isRouteActive(pathname: string, entry: MasterRegistryEntry): boolean {
  if (pathname === entry.route || pathname.startsWith(`${entry.route}/`)) return true;
  return Boolean(entry.legacyRoutes?.some((r) => pathname === r || pathname.startsWith(`${r}/`)));
}

export function MastersDrawerNavBody({
  categories,
  searchQuery,
  pathname,
  collapsedGroups,
  isLoading,
  isError,
  onRetry,
  onToggleGroup,
  onNavigate,
}: {
  categories: MasterRegistryCategoryGroup[];
  searchQuery: string;
  pathname: string;
  collapsedGroups: Record<string, boolean>;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onToggleGroup: (categoryKey: string) => void;
  onNavigate: (route: string) => void;
}) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return (
    <nav aria-label="Master Data Navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
      {isLoading && (
        <div className="space-y-2 px-1" data-testid="masters-drawer-loading">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full rounded-md" />
          ))}
        </div>
      )}

      {isError && !isLoading && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive space-y-2">
          <p className="font-medium">Unable to load master data registry.</p>
          <Button variant="outline" size="sm" onClick={onRetry} className="h-7 text-xs gap-1.5">
            <RefreshCw className="h-3 w-3" />
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && categories.length === 0 && (
        <div className="py-10 px-4 text-center text-xs text-muted-foreground">
          No master catalogs match &ldquo;{searchQuery}&rdquo;.
        </div>
      )}

      {!isLoading && !isError && categories.map((group) => {
        const GroupIcon = resolveMasterIcon(group.icon);
        const isCollapsed = normalizedQuery ? false : Boolean(collapsedGroups[group.category]);

        return (
          <section key={group.category} className="rounded-lg border bg-card/40">
            <button
              type="button"
              onClick={() => onToggleGroup(group.category)}
              aria-expanded={!isCollapsed}
              className="flex w-full items-center justify-between px-2.5 py-2 text-left hover:bg-muted/50 rounded-t-lg transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <GroupIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
                  {group.label}
                </span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0">
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                  {group.items.length}
                </Badge>
                {isCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </span>
            </button>

            {!isCollapsed && (
              <div className="border-t divide-y divide-border/40">
                {group.items.map((item) => {
                  const ItemIcon = resolveMasterIcon(item.icon);
                  const active = isRouteActive(pathname, item);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onNavigate(item.route)}
                      data-testid={`master-nav-${item.key}`}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-muted/60',
                        active && 'bg-primary/10 text-primary font-medium',
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <ItemIcon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            active ? 'text-primary' : 'text-muted-foreground',
                          )}
                        />
                        <span className="truncate">{item.name}</span>
                        {item.isDomainLinkOnly && (
                          <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
                        )}
                      </span>
                      <Badge
                        variant={active ? 'default' : 'secondary'}
                        className="shrink-0 text-[10px] px-1.5 py-0 tabular-nums"
                      >
                        {item.itemCount}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </nav>
  );
}

export function MastersDrawer({
  open,
  onOpenChange,
  registry,
  isLoading,
  isError,
  onRetry,
}: MastersDrawerProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const filteredCategories = useMemo(
    () => filterMasterCategories(registry?.categories, searchQuery),
    [registry, searchQuery],
  );

  const toggleGroup = (categoryKey: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [categoryKey]: !prev[categoryKey] }));
  };

  const handleNavigate = (route: string) => {
    onOpenChange(false);
    navigate(route);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[380px] sm:w-[410px] sm:max-w-[420px] p-0 gap-0 flex flex-col border-l bg-background"
        data-testid="masters-drawer"
      >
        <div className="shrink-0 border-b px-4 py-3.5 bg-card/50">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Database className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-sm font-semibold leading-tight text-foreground">
                  Masters
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground truncate">
                  Centralized operational, clinical &amp; financial catalogs
                </SheetDescription>
              </div>
            </div>
            <SheetClose asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close Masters drawer" className="h-7 w-7 shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </SheetClose>
          </div>

          <div className="mt-3 relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search masters..."
              aria-label="Search masters"
              className="pl-8 pr-7 h-8 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              {registry ? `${registry.totalMasters} catalogs across ${registry.totalCategories} domains` : 'Loading master registry...'}
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('/masters')}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <FolderTree className="h-3 w-3" />
              Overview Hub
            </button>
          </div>
        </div>

        <MastersDrawerNavBody
          categories={filteredCategories}
          searchQuery={searchQuery}
          pathname={pathname}
          collapsedGroups={collapsedGroups}
          isLoading={isLoading}
          isError={isError}
          onRetry={onRetry}
          onToggleGroup={toggleGroup}
          onNavigate={handleNavigate}
        />
      </SheetContent>
    </Sheet>
  );
}
