/**
 * @fileoverview Active Module Switcher Bar inside Left Sidebar
 * @module components/layout/SidebarModuleHeader
 */

import { ChevronDown } from 'lucide-react';
import { CustomTooltip } from '@elovira/ui';
import { MOTION_CLASSES } from '@/config/motion';
import { MODULE_MAP, type ModuleId } from '@/config/module-registry';
import { ModuleEmblem } from '@/features/modules/components/ModuleEmblem';
import { cn } from '@/lib/utils';
import { useModuleStore } from '@/store/module-navigation';

interface SidebarModuleHeaderProps {
  moduleId: ModuleId | null;
  isMini: boolean;
  onAfterTrigger?: () => void;
}

/**
 * Displays the active module (`[Icon] <Module Title> [v]`) at the top of the left sidebar.
 * Clicking opens the right-side Modules App Switcher drawer. Hidden when user has zero modules.
 */
export function SidebarModuleHeader({
  moduleId,
  isMini,
  onAfterTrigger,
}: SidebarModuleHeaderProps) {
  const openModulesDrawer = useModuleStore((s) => s.openModulesDrawer);
  const modulesDrawerOpen = useModuleStore((s) => s.modulesDrawerOpen);
  if (!moduleId) return null;

  const activeModule = MODULE_MAP.get(moduleId);
  if (!activeModule) return null;

  const handleOpen = () => {
    onAfterTrigger?.();
    openModulesDrawer();
  };

  if (isMini) {
    return (
      <div className="px-2 py-2.5 border-b border-[var(--sidebar-border)] flex justify-center shrink-0">
        <CustomTooltip side="right" title={`${activeModule.title} — Switch Module`}>
          <button
            type="button"
            onClick={handleOpen}
            data-testid="sidebar-module-switcher"
            aria-expanded={modulesDrawerOpen}
            aria-label={`Active module: ${activeModule.title}. Open module switcher`}
            className={cn(
              MOTION_CLASSES.navRow,
              'flex h-9 w-9 items-center justify-center rounded-lg border border-transparent',
              'hover:bg-[var(--sidebar-hover-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            )}
          >
            <span
              className={cn(
                MOTION_CLASSES.navIcon,
                'flex h-7 w-7 items-center justify-center rounded-md',
                activeModule.colors.tileBg,
              )}
            >
              <ModuleEmblem moduleId={activeModule.id} size={22} active />
            </span>
          </button>
        </CustomTooltip>
      </div>
    );
  }

  return (
    <div className="px-3 py-2.5 border-b border-[var(--sidebar-border)] shrink-0">
      <button
        type="button"
        onClick={handleOpen}
        data-testid="sidebar-module-switcher"
        aria-expanded={modulesDrawerOpen}
        aria-label={`Active module: ${activeModule.title}. Switch module`}
        className={cn(
          MOTION_CLASSES.navRow,
          'flex w-full items-center justify-between gap-2.5 rounded-lg px-2 py-1.5 text-left',
          'hover:bg-[var(--sidebar-hover-bg)] text-[var(--sidebar-fg)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              MOTION_CLASSES.navIcon,
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
              activeModule.colors.tileBg,
            )}
          >
            <ModuleEmblem moduleId={activeModule.id} size={22} active />
          </span>
          <span className="text-[13px] font-semibold tracking-tight truncate">
            {activeModule.title}
          </span>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 opacity-65 transition-transform duration-[var(--motion-accordion)] ease-[var(--motion-ease-expo)]',
            modulesDrawerOpen && 'rotate-180 opacity-100',
          )}
        />
      </button>
    </div>
  );
}
