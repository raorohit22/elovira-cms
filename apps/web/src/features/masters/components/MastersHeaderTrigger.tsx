/**
 * @fileoverview Global Header Masters Entry Button & Drawer Controller
 * @module features/masters/components/MastersHeaderTrigger
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { Database } from 'lucide-react';
import { Button } from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useMasterRegistry } from '@/lib/hooks/use-masters';
import { cn } from '@/lib/utils';
import { MastersDrawer } from './MastersDrawer';

const MASTER_ACCESS_PERMISSIONS = [
  'masters.registry.read',
  'masters.geographic.read',
  'masters.healthcare.read',
  'masters.clinical.read',
  'masters.medical_catalog.read',
  'masters.laboratory.read',
  'masters.financial.read',
  'masters.services.read',
  'reference-data:read',
  'clinic:branches:read',
  'clinic:tariffs:read',
  'clinic:lab:read',
  'clinic:pharmacy:read',
  'clinic:finance:read',
  'clinic:staff:read',
  'clinic:terminology:read',
];

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function MastersHeaderTrigger() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, canAny } = usePermissions();

  const hasSyncMasterAccess = Boolean(user?.isSuperAdmin) || canAny(MASTER_ACCESS_PERMISSIONS);
  const { data, isLoading, isError, refetch } = useMasterRegistry(hasSyncMasterAccess);

  const isVisible = hasSyncMasterAccess && (data ? data.totalMasters > 0 : true);
  const isMastersRouteActive = pathname === '/masters' || pathname.startsWith('/masters/');

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
        if (isEditableElement(event.target)) return;
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid="masters-header-trigger"
        data-title="Masters (Ctrl+Shift+M)"
        title="Masters — Master Data Management (Ctrl+Shift+M)"
        aria-label="Masters"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          'h-8 gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors',
          (open || isMastersRouteActive) && 'border-primary/20 bg-primary/10 text-primary',
        )}
      >
        <Database className="h-4 w-4 shrink-0" />
        <span className="hidden md:inline">Masters</span>
      </Button>

      <MastersDrawer
        open={open}
        onOpenChange={setOpen}
        registry={data}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
      />
    </>
  );
}
