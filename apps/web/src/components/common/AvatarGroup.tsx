/**
 * Stacked Avatar Group Presentation Component
 *
 * Composes `@elovira/ui` Avatar primitives with overflow count pill and offline-safe
 * initials fallback (`AvatarFallback`) so stacked team indicators stay theme-consistent.
 *
 * @module components/common/AvatarGroup
 */

import React from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup as UiAvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  cn,
} from "@elovira/ui";

export interface AvatarItem {
  name: string;
  avatar: string;
}

export interface AvatarGroupProps {
  /** List of avatars to display in stacked layout */
  avatars: AvatarItem[];
  /** Maximum number of avatars to display before showing +N counter */
  max?: number;
  /** Size preset matching design-system Avatar scale */
  size?: "sm" | "md" | "lg";
  /** Optional class names for outer wrapper */
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name
    .trim()
    .replace(/^(?:dr|mr|mrs|ms|prof)\.?\s+/i, "");
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Displays an overlapping stack of user avatars backed by Radix Avatar primitives.
 */
export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  max = 3,
  size = "sm",
  className,
}) => {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;
  const avatarSize = size === "md" ? "default" : size;

  return (
    <UiAvatarGroup className={cn("items-center -space-x-1.5", className)}>
      {visibleAvatars.map((item, index) => (
        <Avatar
          key={`${item.name}-${index}`}
          size={avatarSize}
          title={item.name}
          className="border-2 border-background shadow-xs"
        >
          <AvatarImage src={item.avatar} alt={item.name} />
          <AvatarFallback className="text-[10px] font-semibold">
            {getInitials(item.name)}
          </AvatarFallback>
        </Avatar>
      ))}
      {remainingCount > 0 && (
        <AvatarGroupCount
          className={cn(
            "border-2 border-background text-[10px] font-semibold shadow-xs",
            size === "sm" && "size-6",
            size === "md" && "size-8 text-xs",
            size === "lg" && "size-10 text-sm"
          )}
          title={`${remainingCount} more assignees`}
        >
          +{remainingCount}
        </AvatarGroupCount>
      )}
    </UiAvatarGroup>
  );
};
