/**
 * Clinical Email Mailbox Sidebar Component
 *
 * Left drawer panel for the email client:
 * - Active user profile card and primary "Compose" CTA button.
 * - Standard mailbox folders: Inbox, Starred, Sent, Drafts, Deleted, Spam with dynamic counter badges.
 * - Secondary expandable folders: Important, All Mail.
 * - Categorization labels: Medical, Work, Social, Personal with colored square markers.
 * - Custom folder directories: Projects, Personal, Work.
 *
 * @module features/email/components/EmailSidebar
 */

import React, { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Inbox,
  Star,
  Send,
  FileText,
  Trash2,
  AlertOctagon,
  Bookmark,
  Mail,
  Edit,
  Plus,
  Folder,
} from "lucide-react";
import {
  Button,
  Badge,
  Avatar,
  AvatarFallback,
} from "@elovira/ui";
import { useAuthStore } from "@/store/auth";
import type { Email, EmailFolder } from "../types/email";

export interface EmailSidebarProps {
  currentFolder?: EmailFolder;
  onSelectFolder?: (folder: EmailFolder) => void;
  onCompose?: () => void;
  unreadCount?: number;
  emails?: Email[];
}

interface NavItem {
  key: EmailFolder;
  label: string;
  icon: LucideIcon;
  count: number;
  isBadge?: boolean;
}

interface LabelItem {
  name: string;
  colorClass: string;
}

interface FolderItem {
  name: string;
  colorClass: string;
}

/* ─── Data Configurations (Same to Same as Original) ───── */

const PRIMARY_EMAILS: NavItem[] = [
  { key: "inbox", label: "Inbox", icon: Inbox, count: 0, isBadge: true },
  { key: "starred", label: "Starred", icon: Star, count: 0 },
  { key: "sent", label: "Sent", icon: Send, count: 0 },
  { key: "drafts", label: "Drafts", icon: FileText, count: 0 },
  { key: "deleted", label: "Deleted", icon: Trash2, count: 0 },
  { key: "spam", label: "Spam", icon: AlertOctagon, count: 0 },
];

const MORE_EMAILS: NavItem[] = [
  { key: "important", label: "Important", icon: Bookmark, count: 0 },
  { key: "all", label: "All Emails", icon: Mail, count: 0 },
];

const PRIMARY_LABELS: LabelItem[] = [
  { name: "Team Events", colorClass: "bg-emerald-500" },
  { name: "Work", colorClass: "bg-amber-500" },
  { name: "External", colorClass: "bg-rose-500" },
  { name: "Projects", colorClass: "bg-sky-500" },
];

const MORE_LABELS: LabelItem[] = [
  { name: "Applications", colorClass: "bg-purple-500" },
  { name: "Design", colorClass: "bg-cyan-500" },
];

const PRIMARY_FOLDERS: FolderItem[] = [
  { name: "Projects", colorClass: "text-rose-500 fill-rose-500/20" },
  { name: "Personal", colorClass: "text-amber-500 fill-amber-500/20" },
  { name: "Finance", colorClass: "text-emerald-500 fill-emerald-500/20" },
];

const MORE_FOLDERS: FolderItem[] = [
  { name: "Projects", colorClass: "text-sky-500 fill-sky-500/20" },
  { name: "Personal", colorClass: "text-primary fill-primary/20" },
];

/**
 * EmailSidebar Component
 *
 * Left drawer navigation for the email application.
 * Faithfully mirrors the preclinic-original theme:
 * - User Profile Card
 * - Primary Compose CTA Button
 * - Emails Navigation (Inbox, Starred, Sent, Drafts, Deleted, Spam + Show More)
 * - Labels Navigation (with colored dot tags + Show More)
 * - Folders Navigation (with colored folder icons + Show More)
 */
export const EmailSidebar: React.FC<EmailSidebarProps> = ({
  currentFolder = "inbox",
  onSelectFolder,
  onCompose,
  unreadCount = 0,
  emails = [],
}) => {
  const user = useAuthStore((s) => s.user);
  const displayName = user?.fullName || "Clinic Staff";
  const displayEmail = user?.email || "";
  const initials = displayName.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "CS";

  const folderCount = (folderKey: EmailFolder): number => {
    if (folderKey === "inbox") return unreadCount;
    if (folderKey === "starred") return emails.filter((e) => e.starred).length;
    if (folderKey === "all") return emails.length;
    return emails.filter((e) => (e.folder || "inbox").toLowerCase() === folderKey).length;
  };
  const [showMoreEmails, setShowMoreEmails] = useState(false);
  const [showMoreLabels, setShowMoreLabels] = useState(false);
  const [showMoreFolders, setShowMoreFolders] = useState(false);

  const displayedEmails = showMoreEmails
    ? [...PRIMARY_EMAILS, ...MORE_EMAILS]
    : PRIMARY_EMAILS;

  const displayedLabels = showMoreLabels
    ? [...PRIMARY_LABELS, ...MORE_LABELS]
    : PRIMARY_LABELS;

  const displayedFolders = showMoreFolders
    ? [...PRIMARY_FOLDERS, ...MORE_FOLDERS]
    : PRIMARY_FOLDERS;

  return (
    <div className="w-full lg:w-[280px] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex-shrink-0 hidden lg:flex flex-col bg-white dark:bg-slate-950">
      <div className="flex-1 h-full overflow-y-auto custom-scrollbar">
        <div className="p-3 sm:p-4">
          {/* User Profile Box */}
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-sm p-2.5 mb-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Avatar className="w-10 h-10 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h6 className="mb-0 text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {displayName}
                </h6>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-0 truncate">
                  {displayEmail}
                </p>
              </div>
            </div>
          </div>

          {/* Compose Button */}
          <Button
            className="w-full justify-center bg-primary hover:bg-primary-hover text-white mb-4 shadow-xs font-medium"
            onClick={onCompose}
          >
            <Edit className="w-4 h-4 mr-2" />
            Compose
          </Button>

          {/* Emails Section */}
          <div className="mt-3">
            <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2 px-1">
              Emails
            </h5>
            <div className="border-b border-slate-200 dark:border-slate-800 mb-3 pb-3 space-y-0.5">
              {displayedEmails.map((item) => {
                const isActive = currentFolder === item.key;
                const Icon = item.icon;
                const count = folderCount(item.key);

                return (
                  <Button
                    type="button"
                    variant="ghost"
                    key={item.key}
                    onClick={() => onSelectFolder?.(item.key)}
                    className={`w-full h-auto flex items-center justify-between p-2 rounded-md text-sm font-medium ${
                      isActive
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-slate-100"
                    }`}
                  >
                    <span className="flex items-center">
                      <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 mr-2.5 shrink-0" />
                      {item.label}
                    </span>

                    {item.isBadge ? (
                      <Badge
                        variant="destructive"
                        className="text-[11px] h-5 rounded-full px-2"
                      >
                        {count}
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {String(count).padStart(2, "0")}
                      </span>
                    )}
                  </Button>
                );
              })}

              {/* Show More / Show Less Toggle */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowMoreEmails(!showMoreEmails)}
                className="w-full h-auto justify-start text-left px-2 pt-1 pb-0 hover:bg-transparent text-xs text-slate-500 dark:text-slate-400 hover:text-primary font-medium"
              >
                {showMoreEmails ? "Show Less" : "Show More"}
              </Button>
            </div>
          </div>

          {/* Labels Section */}
          <div className="border-b border-slate-200 dark:border-slate-800 mb-3 pb-3">
            <div className="flex items-center justify-between mb-2 px-1">
              <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0">
                Labels
              </h5>
              <Button
                variant="ghost"
                size="icon-xxs"
                className="text-primary hover:text-primary-hover hover:bg-transparent p-0"
                data-title="Add Label"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-0.5">
              {displayedLabels.map((label) => (
                <Button
                  type="button"
                  variant="ghost"
                  key={label.name}
                  className="w-full h-auto justify-start flex items-center p-2 rounded-md text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-xs ${label.colorClass} mr-2.5 shrink-0`}
                  />
                  {label.name}
                </Button>
              ))}

              {/* Show More / Show Less Toggle */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowMoreLabels(!showMoreLabels)}
                className="w-full h-auto justify-start text-left px-2 pt-1 pb-0 hover:bg-transparent text-xs text-slate-500 dark:text-slate-400 hover:text-primary font-medium"
              >
                {showMoreLabels ? "Show Less" : "Show More"}
              </Button>
            </div>
          </div>

          {/* Folders Section */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0">
                Folders
              </h5>
              <Button
                variant="ghost"
                size="icon-xxs"
                className="text-primary hover:text-primary-hover hover:bg-transparent p-0"
                data-title="Add Folder"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-0.5">
              {displayedFolders.map((fld, idx) => (
                <Button
                  type="button"
                  variant="ghost"
                  key={`${fld.name}-${idx}`}
                  className="w-full h-auto justify-start flex items-center p-2 rounded-md text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
                >
                  <Folder className={`w-4 h-4 mr-2.5 shrink-0 ${fld.colorClass}`} />
                  {fld.name}
                </Button>
              ))}

              {/* Show More / Show Less Toggle */}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowMoreFolders(!showMoreFolders)}
                className="w-full h-auto justify-start text-left px-2 pt-1 pb-0 hover:bg-transparent text-xs text-slate-500 dark:text-slate-400 hover:text-primary font-medium"
              >
                {showMoreFolders ? "Show Less" : "Show More"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
