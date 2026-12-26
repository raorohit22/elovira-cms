/**
 * @fileoverview Centralized Enterprise Masters Overview Hub
 * @module features/masters/components/MastersOverviewHub
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Download, ExternalLink, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
} from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import { PageHeader } from '@/components/common/PageHeader';
import {
  resolveMasterEntryAnimatedIconKey,
  resolveNavAnimatedIconKey,
} from '@/config/animated-icon-map';
import { exportMasterCsv, useMasterRegistry } from '@/lib/hooks/use-masters';

export function MastersOverviewHub() {
  const { data: registry, isLoading } = useMasterRegistry();
  const [query, setQuery] = useState('');

  const filteredGroups = useMemo(() => {
    if (!registry?.categories) return [];
    const q = query.trim().toLowerCase();
    if (!q) return registry.categories;
    return registry.categories
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q)
            || item.description.toLowerCase().includes(q)
            || g.label.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [registry, query]);

  const totalRecords = useMemo(
    () =>
      (registry?.categories || []).reduce(
        (acc, g) => acc + g.items.reduce((inner, item) => inner + item.itemCount, 0),
        0,
      ),
    [registry],
  );

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Master Data Management (MDM)"
        breadcrumb={[{ title: 'Administration' }, { title: 'Masters Hub' }]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs gap-1.5">
              <AnimatedIcon name="masters" size={16} />
              {registry?.totalMasters ?? 0} Catalogs · {totalRecords.toLocaleString()} Records
            </Badge>
          </div>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter master catalogs by domain or name..."
          className="pl-9 h-9 text-xs"
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && filteredGroups.map((group) => {
        const groupIconKey = resolveNavAnimatedIconKey({ id: `mst_grp_${group.category}` }) ?? 'masters';
        return (
          <section key={group.category} className="space-y-2.5">
            <div className="flex items-center gap-2 border-b pb-1.5">
              <AnimatedIcon name={groupIconKey} size={22} />
              <h2 className="text-sm font-semibold text-foreground">{group.label}</h2>
              <Badge variant="secondary" className="text-[10px]">
                {group.items.length}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {group.items.map((item) => {
                const itemIconKey = resolveMasterEntryAnimatedIconKey(item.key) ?? 'masters';
                return (
                  <Card
                    key={item.key}
                    data-icon-trigger="true"
                    className="hover:border-primary/40 transition-colors"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                            <AnimatedIcon name={itemIconKey} size={24} />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-sm truncate">{item.name}</CardTitle>
                            <Badge variant="outline" className="mt-1 text-[10px] font-normal">
                              {item.tenantScope === 'PLATFORM_SHARED' ? 'Platform Shared' : item.tenantScope === 'DOMAIN_LINK' ? 'Directory Link' : 'Tenant Scoped'}
                            </Badge>
                          </div>
                        </div>
                        <Badge variant="secondary" className="tabular-nums text-xs shrink-0">
                          {item.itemCount}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <CardDescription className="text-xs line-clamp-2 min-h-[2rem]">
                        {item.description}
                      </CardDescription>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t">
                        <Button asChild size="sm" variant="default" className="h-7 text-xs gap-1">
                          <Link to={item.route}>
                            Manage {item.isDomainLinkOnly ? <ExternalLink className="h-3 w-3" /> : null}
                          </Link>
                        </Button>
                        {item.operations.includes('export') && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => exportMasterCsv(item.key)}
                            className="h-7 text-xs gap-1 text-muted-foreground"
                          >
                            <Download className="h-3 w-3" />
                            CSV
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
