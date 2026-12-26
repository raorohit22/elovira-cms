/**
 * @fileoverview Shared Navigation Icon Renderer preferring `@elovira/ui/icons`
 * @module components/common/NavAnimatedIcon
 */

import { AnimatedIcon, hasAnimatedIcon } from '@elovira/ui/icons';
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
  /** Fallback class for specialized custom component slots (e.g., `h-4 w-4`). */
  fallbackClassName?: string;
  className?: string;
}

/** Renders the mapped proprietary animated SVG icon cleanly with custom slot fallback support. */
export function NavAnimatedIcon({
  item,
  size = 22,
  active = false,
  fallbackClassName = 'h-4 w-4 shrink-0',
  className,
}: NavAnimatedIconProps) {
  const stringKey = typeof item.icon === 'string' && hasAnimatedIcon(item.icon) ? item.icon : undefined;
  const animatedKey = resolveNavAnimatedIconKey(item) ?? stringKey;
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

  if (typeof item.icon === 'function') {
    const FallbackIcon = item.icon;
    return <FallbackIcon className={cn(MOTION_CLASSES.navIcon, fallbackClassName, className)} />;
  }
  return null;
}
