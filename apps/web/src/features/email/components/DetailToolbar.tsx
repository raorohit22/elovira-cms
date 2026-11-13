import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  CornerUpLeft,
  ChevronsLeft,
  CornerUpRight,
  Bookmark,
  Archive,
  MailOpen,
  Printer,
  Star,
  MoreVertical,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ─── Types & Config ───────────────────────────────────── */

export interface DetailToolbarProps {
  onBack: () => void;
}

interface ToolbarAction {
  icon: LucideIcon;
  label: string;
  iconClass?: string;
}

const DESKTOP_TOOLBAR_ACTIONS: ToolbarAction[] = [
  { icon: CornerUpLeft, label: "Reply" },
  { icon: ChevronsLeft, label: "Reply All" },
  { icon: CornerUpRight, label: "Forward" },
  { icon: Bookmark, label: "Bookmark" },
  { icon: Archive, label: "Archive" },
  { icon: MailOpen, label: "Mark Unread" },
  { icon: Printer, label: "Print" },
  {
    icon: Star,
    label: "Star",
    iconClass: "fill-amber-400 text-amber-400",
  },
];

const ICON_BTN_CLASS =
  "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-colors";

/**
 * DetailToolbar Component
 *
 * Top action toolbar with back button, people selector dropdown,
 * desktop quick-actions strip, and mobile overflow menu.
 */
export const DetailToolbar: React.FC<DetailToolbarProps> = ({ onBack }) => {
  return (
    <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        {/* Back Button */}
        <Button
          variant="outline"
          size="icon-sm"
          onClick={onBack}
          className={`shrink-0 ${ICON_BTN_CLASS}`}
          data-title="Back to Inbox"
        >
          <CornerUpLeft className="w-4 h-4" />
        </Button>

        {/* People Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium shadow-xs"
            >
              <Badge
                variant="secondary"
                className="mr-1.5 px-1.5 h-4.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              >
                5
              </Badge>
              Peoples
              <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40 rounded-sm">
            <DropdownMenuItem className="text-xs">Rufana</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Sean Hill</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Cameron Drake</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop Quick Actions */}
      <div className="hidden sm:flex items-center gap-1.5">
        {DESKTOP_TOOLBAR_ACTIONS.map(({ icon: Icon, label, iconClass }) => (
          <Button
            key={label}
            variant="outline"
            size="icon-sm"
            className={ICON_BTN_CLASS}
            data-title={label}
          >
            <Icon className={`w-4 h-4 ${iconClass ?? ""}`} />
          </Button>
        ))}
      </div>

      {/* Mobile Overflow Menu Button */}
      <div className="flex sm:hidden">
        <Button
          variant="outline"
          size="icon-sm"
          className="border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          data-title="More Options"
        >
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
