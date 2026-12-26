/**
 * @fileoverview Shared Navigation Icon Renderer preferring `@elovira/ui/icons` with clean Lucide fallback
 * @module components/common/NavAnimatedIcon
 */

import { AnimatedIcon } from '@elovira/ui/icons';
import { resolveNavAnimatedIconKey } from '@/config/animated-icon-map';
import { MOTION_CLASSES } from '@/config/motion';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';

export interface NavAnimatedIconProps {
  item: Pick<NavItem, 'id' | 'path' | 'icon'>;
  /** Icon pixel dimension when rendering a proprietary animated SVG (default: 22 for sidebar). */
  size?: number;
  /** Marks active/selected route emphasis cleanly. */
  active?: boolean;
  /** Fallback class for Lucide icon sizing (e.g., `h-4 w-4`). */
  fallbackClassName?: string;
  className?: string;
}

/** Renders proprietary animated SVG icon when mapped, or falls back smoothly to the item's Lucide icon. */
export function NavAnimatedIcon({
  item,
  size = 22,
  active = false,
  fallbackClassName = 'h-4 w-4 shrink-0',
  className,
}: NavAnimatedIconProps) {
  const animatedKey = resolveNavAnimatedIconKey(item);
  if (animatedKey) {
    return (
      <AnimatedIcon
        name={animatedKey}
        size={size}
        active={active}
        className={cn(MOTION_CLASSES.navIcon, className)}
      />
    );
  }

  const FallbackIcon = item.icon;
  if (!FallbackIcon) return null;
  return <FallbackIcon className={cn(MOTION_CLASSES.navIcon, fallbackClassName, className)} />;
}
