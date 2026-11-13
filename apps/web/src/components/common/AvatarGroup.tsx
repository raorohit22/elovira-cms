/**
 * Stacked Avatar Group Presentation Primitive Component
 *
 * Renders an overlapping avatar stack for assigned personnel:
 * - Configurable maximum visible threshold (`max`, default 3).
 * - Overflow badge pill (`+N`).
 * - Size variants (`sm`, `md`, `lg`).
 * - Image error fallback to dynamic SVG avatar URL.
 *
 * @module components/common/AvatarGroup
 */

import React from "react";
import { cn } from "@/lib/utils";

export interface AvatarItem {
  name: string;
  avatar: string;
}

export interface AvatarGroupProps {
  /** List of avatars to display in stacked layout */
  avatars: AvatarItem[];
  /** Maximum number of avatars to display before showing +N counter */
  max?: number;
  /** Custom size for avatars in pixels or tailwind class (default 28px) */
  size?: "sm" | "md" | "lg";
  /** Optional class names for outer wrapper */
  className?: string;
}

/**
 * AvatarGroup Component
 *
 * Enterprise-grade stacked avatar group primitive that gracefully handles
 * image fallbacks using UI-Avatars and displays an overflow counter when avatars exceed max count.
 */
export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  max = 3,
  size = "sm",
  className,
}) => {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  const sizeClasses = {
    sm: "w-6 h-6 text-[10px]",
    md: "w-8 h-8 text-xs",
    lg: "w-10 h-10 text-sm",
  }[size];

  return (
    <div className={cn("flex items-center -space-x-1.5", className)}>
      {visibleAvatars.map((item, index) => (
        <img
          key={index}
          src={item.avatar}
          alt={item.name}
          title={item.name}
          className={cn(
            "rounded-full object-cover border-2 border-white dark:border-slate-900 shrink-0 shadow-xs",
            sizeClasses
          )}
          onError={(e) => {
            // Graceful fallback to initial-based avatar
            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              item.name
            )}&background=e2e8f0&color=475569`;
          }}
        />
      ))}
      {remainingCount > 0 && (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-2 border-white dark:border-slate-900 shrink-0 shadow-xs",
            sizeClasses
          )}
          title={`${remainingCount} more assignees`}
        >
          +{remainingCount}
        </span>
      )}
    </div>
  );
};
