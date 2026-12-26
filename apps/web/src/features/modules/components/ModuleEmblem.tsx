/**
 * @fileoverview Module Emblem Adapter Rendering `@elovira/ui/icons` for All 20 Enterprise Modules
 * @module features/modules/components/ModuleEmblem
 */

import { AnimatedIcon } from '@elovira/ui/icons';
import { resolveModuleAnimatedIconKey } from '@/config/animated-icon-map';
import type { ModuleId } from '@/config/module-registry';
import { cn } from '@/lib/utils';

interface ModuleEmblemProps {
  moduleId: ModuleId;
  /** Icon size in pixels (`36` default for 48x48 drawer tiles, `22` for sidebar switchers). */
  size?: number;
  active?: boolean;
  className?: string;
}

/**
 * Renders Elovira's proprietary multi-tone animated SVG illustration for any module ID.
 */
export function ModuleEmblem({
  moduleId,
  size = 36,
  active = false,
  className,
}: ModuleEmblemProps) {
  return (
    <AnimatedIcon
      name={resolveModuleAnimatedIconKey(moduleId)}
      size={size}
      active={active}
      className={cn('shrink-0', className)}
    />
  );
}
