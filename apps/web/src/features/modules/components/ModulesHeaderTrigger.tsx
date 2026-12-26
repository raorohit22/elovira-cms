/**
 * @fileoverview Header 3x3 Modules App-Switcher Trigger with Ctrl+Shift+M Shortcut
 * @module features/modules/components/ModulesHeaderTrigger
 */

import { useEffect, useMemo } from 'react';
import { Button } from '@elovira/ui';
import { useCurrentUser } from '@/hooks/use-permissions';
import { getAuthorizedModules } from '@/config/module-navigation-resolvers';
import { useModuleStore } from '@/store/module-navigation';
import { ModulesGridIcon } from './ModulesGridIcon';
import { ModulesDrawer } from './ModulesDrawer';

/**
 * Global header trigger placed immediately beside ProfileDropdown to open the right-side Modules drawer.
 * Button sizing (`icon-sm`) and surface tokens match adjacent Calendar and Notification buttons exactly.
 */
export function ModulesHeaderTrigger() {
  const user = useCurrentUser();
  const drawerOpen = useModuleStore((s) => s.modulesDrawerOpen);
  const toggleDrawer = useModuleStore((s) => s.toggleModulesDrawer);
  const setDrawerOpen = useModuleStore((s) => s.setModulesDrawerOpen);

  const hasModules = useMemo(() => getAuthorizedModules(user).length > 0, [user]);

  useEffect(() => {
    if (!hasModules) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
        const target = event.target as HTMLElement | null;
        const isEditable =
          target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
        if (isEditable) return;
        event.preventDefault();
        toggleDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasModules, toggleDrawer]);

  if (!hasModules) return null;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={toggleDrawer}
        aria-label="Modules"
        aria-expanded={drawerOpen}
        aria-haspopup="dialog"
        data-testid="modules-header-trigger"
        data-title="Modules (Ctrl+Shift+M)"
        className="group border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors"
      >
        <ModulesGridIcon className="h-4 w-4" variant="topbar" />
      </Button>

      <ModulesDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </>
  );
}
