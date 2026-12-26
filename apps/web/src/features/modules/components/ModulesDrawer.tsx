/**
 * @fileoverview Categorized 3-Column App Switcher Modules Drawer
 * @module features/modules/components/ModulesDrawer
 */

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Search, X } from 'lucide-react';
import {
  Badge,
  Button,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/use-permissions';
import type { PermissionSubject } from '@/lib/permissions';
import type { AppModuleDefinition, ModuleId } from '@/config/module-registry';
import {
  getAuthorizedModuleCategories,
  getAuthorizedModules,
  resolveModuleLandingRoute,
  type AuthorizedModuleCategoryGroup,
} from '@/config/module-navigation-resolvers';
import { useModuleStore } from '@/store/module-navigation';
import { ModuleEmblem } from './ModuleEmblem';
import { ModulesGridIcon } from './ModulesGridIcon';

export interface ModulesDrawerBodyProps {
  categories: readonly AuthorizedModuleCategoryGroup[];
  activeModuleId: ModuleId | null;
  searchQuery: string;
  onClearSearch?: () => void;
  onSelectModule: (mod: AppModuleDefinition) => void;
}

/** Presentational categorized 3-column grid of permitted modules for drawer and unit testing. */
export function ModulesDrawerBody({
  categories,
  activeModuleId,
  searchQuery,
  onClearSearch,
  onSelectModule,
}: ModulesDrawerBodyProps) {
  if (categories.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <ModulesGridIcon className="h-8 w-8 text-muted-foreground/40 mb-3" />
        <p className="text-sm font-medium text-foreground">No matching modules</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {searchQuery
            ? `No permitted workspace matched "${searchQuery}".`
            : 'Your current account has no assigned clinic modules.'}
        </p>
        {searchQuery && onClearSearch && (
          <Button variant="outline" size="sm" className="mt-3 h-7 text-xs" onClick={onClearSearch}>
            Clear Search
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4 space-y-5" role="region" aria-label="Modules Directory">
      {categories.map(({ category, modules }, catIdx) => {
        const CategoryIcon = category.icon;
        return (
          <section
            key={category.id}
            aria-labelledby={`mod-cat-${category.id}`}
            style={{ animationDelay: `${Math.min(catIdx, 5) * 35}ms` }}
            className="space-y-2.5 animate-modules-cat-in"
          >
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <CategoryIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <h3
                  id={`mod-cat-${category.id}`}
                  className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate"
                >
                  {category.label}
                </h3>
              </div>
              <Badge variant="outline" className="h-4 px-1.5 text-[10px] font-medium text-muted-foreground">
                {modules.length}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {modules.map((mod) => {
                const isActive = mod.id === activeModuleId;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    data-testid={`module-tile-${mod.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    title={mod.shortDescription}
                    onClick={() => onSelectModule(mod)}
                    className={cn(
                      'group flex flex-col items-center justify-start gap-2 rounded-xl border px-2 py-3 text-center transition-all duration-200',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      isActive
                        ? 'border-primary/45 bg-primary/[0.06] shadow-2xs'
                        : 'border-transparent bg-transparent hover:border-border/75 hover:bg-muted/55',
                    )}
                  >
                    <span
                      className={cn(
                        'relative flex h-12 w-12 items-center justify-center rounded-xl border border-border/35 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:transform-none',
                        mod.colors.tileBg,
                        mod.colors.iconText,
                        isActive && 'ring-2 ring-primary/45 border-primary/40',
                      )}
                    >
                      <ModuleEmblem moduleId={mod.id} />
                    </span>
                    <span className="text-[11.5px] font-medium leading-tight text-foreground line-clamp-2">
                      {mod.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export interface ModulesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional subject override for deterministic component tests. */
  userOverride?: PermissionSubject | null;
}

/** Right-side enterprise App Switcher displaying all permitted Elovira modules grouped by category. */
export function ModulesDrawer({ open, onOpenChange, userOverride }: ModulesDrawerProps) {
  const navigate = useNavigate();
  const storeUser = useCurrentUser();
  const user = userOverride !== undefined ? userOverride : storeUser;
  const activeModuleId = useModuleStore((s) => s.activeModuleId);
  const setActiveModuleId = useModuleStore((s) => s.setActiveModuleId);
  const [searchQuery, setSearchQuery] = useState('');

  const totalCount = useMemo(() => getAuthorizedModules(user).length, [user]);
  const categories = useMemo(
    () => getAuthorizedModuleCategories(user, searchQuery),
    [user, searchQuery],
  );

  const handleSelectModule = (mod: AppModuleDefinition) => {
    setActiveModuleId(mod.id);
    onOpenChange(false);
    setSearchQuery('');
    navigate(resolveModuleLandingRoute(mod, user));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full sm:w-[420px] sm:max-w-[440px] p-0 gap-0 flex flex-col border-l bg-background"
        data-testid="modules-drawer"
      >
        <div className="shrink-0 border-b px-4 py-3.5 bg-card/50">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <ModulesGridIcon className="h-4 w-4" variant="drawer" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <SheetTitle className="text-sm font-semibold leading-tight text-foreground">
                    Modules
                  </SheetTitle>
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px] font-medium">
                    {totalCount}
                  </Badge>
                </div>
                <SheetDescription className="text-xs text-muted-foreground truncate">
                  Switch application module and contextual navigation
                </SheetDescription>
              </div>
            </div>
            <SheetClose asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close Modules drawer" className="h-7 w-7 shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </SheetClose>
          </div>

          <div className="mt-3 relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search modules or workflows..."
              aria-label="Search modules"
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
        </div>

        <ModulesDrawerBody
          categories={categories}
          activeModuleId={activeModuleId}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onSelectModule={handleSelectModule}
        />
      </SheetContent>
    </Sheet>
  );
}
