/**
 * Clinical Email Inbox Message Stream Component
 *
 * Renders the tabular / list mailbox interface:
 * - Header toolbar with global email search, Filter, Settings, and Refresh triggers.
 * - Multi-select checkboxes for batch triage.
 * - Star bookmarking toggle.
 * - Sender avatar, name, subject preview, attachment clip icon, and timestamp.
 * - Visual distinction between unread (bold) and read threads.
 *
 * @module features/email/components/EmailList
 */

import React from "react";
import {
  Search,
  Filter,
  Settings,
  RefreshCcw,
  Star,
  Paperclip,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Email } from "../types/email";

/* ─── Props ────────────────────────────────────────────── */

export interface EmailListProps {
  emails: Email[];
  selectedEmailId: number | null;
  onSelectEmail: (id: number) => void;
  onToggleStar?: (id: number, e: React.MouseEvent) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onRefresh?: () => void;
}

/* ─── Toolbar Action Buttons Config ────────────────────── */

/**
 * Toolbar icon-button definitions for the header action strip.
 * Each entry renders a standardised shadcn outline icon button.
 */
const TOOLBAR_ACTIONS = [
  { icon: Filter, label: "Filter" },
  { icon: Settings, label: "Settings" },
  { icon: RefreshCcw, label: "Refresh" },
] as const;

/**
 * EmailList Component
 *
 * Mail stream browser view with search, filter actions, star flags,
 * unread badges, sender avatars, and attachment indicators.
 * All interactive elements use shadcn primitives (Button, Input, Checkbox, Avatar).
 */
export const EmailList: React.FC<EmailListProps> = ({
  emails,
  onSelectEmail,
  onToggleStar,
  searchQuery,
  onSearchChange,
  onRefresh,
}) => {
  /** Map toolbar action key → handler */
  const actionHandlers: Record<string, (() => void) | undefined> = {
    Refresh: onRefresh,
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full min-w-0 overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
        <div>
          <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Inbox
          </h4>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-1">
            <span>2345 Emails</span>
            <span className="w-1 h-1 rounded-full bg-primary" />
            <span>56 Unread</span>
          </div>
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 w-[200px] bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            />
          </div>

          {/* Data-driven toolbar icon buttons */}
          {TOOLBAR_ACTIONS.map(({ icon: Icon, label }) => (
            <Button
              key={label}
              variant="outline"
              size="icon-sm"
              className="border-slate-200 dark:border-slate-800"
              data-title={label}
              onClick={actionHandlers[label]}
            >
              <Icon className="w-4 h-4" />
            </Button>
          ))}
        </div>
      </div>

      {/* Email Stream */}
      <div className="flex-1 h-full min-h-0 w-full min-w-0 overflow-y-auto custom-scrollbar">
        <div className="divide-y divide-slate-100 dark:divide-slate-800/50 w-full min-w-0">
          {emails.map((email) => (
            <EmailRow
              key={email.id}
              email={email}
              onSelect={onSelectEmail}
              onToggleStar={onToggleStar}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── EmailRow Sub-Component ───────────────────────────── */

interface EmailRowProps {
  email: Email;
  onSelect: (id: number) => void;
  onToggleStar?: (id: number, e: React.MouseEvent) => void;
}

/**
 * Single email row — extracted for SRP, readability, and potential memoisation.
 * Uses shadcn Checkbox, Button, Avatar for consistency.
 */
const EmailRow: React.FC<EmailRowProps> = ({ email, onSelect, onToggleStar }) => {
  return (
    <div
      className={`flex items-start p-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 cursor-pointer transition-colors w-full min-w-0 ${
        email.unread ? "bg-slate-50/50 dark:bg-slate-900/20" : ""
      }`}
      onClick={() => onSelect(email.id)}
    >
      {/* Checkbox + Star */}
      <div className="flex items-center gap-3 pt-1 flex-shrink-0">
        <Checkbox
          onClick={(e) => e.stopPropagation()}
          className="border-slate-300 dark:border-slate-700"
        />
        <Button
          variant="ghost"
          size="icon-xxs"
          className="text-slate-300 hover:text-amber-400"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStar?.(email.id, e);
          }}
          data-title="Star message"
        >
          <Star
            className={`w-4 h-4 ${
              email.starred ? "fill-amber-400 text-amber-400" : ""
            }`}
          />
        </Button>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-w-0 ml-3 sm:ml-4 overflow-hidden">
        {/* Sender + Time */}
        <div className="flex items-center justify-between mb-1 gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Avatar className="w-6 h-6 flex-shrink-0">
              <AvatarImage src={email.avatar} alt={email.sender} />
              <AvatarFallback
                className={`text-[10px] text-white ${email.color}`}
              >
                {email.initials}
              </AvatarFallback>
            </Avatar>
            <span
              className={`text-sm truncate ${
                email.unread
                  ? "font-semibold text-slate-900 dark:text-slate-100"
                  : "font-medium text-slate-700 dark:text-slate-300"
              }`}
            >
              {email.sender}
            </span>
          </div>
          <span
            className={`text-xs flex-shrink-0 whitespace-nowrap ml-2 ${
              email.unread
                ? "font-medium text-slate-900 dark:text-slate-100"
                : "text-slate-500"
            }`}
          >
            {email.time}
          </span>
        </div>

        {/* Subject + Preview + Attachment */}
        <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
          <span
            className={`text-sm truncate shrink-0 max-w-[130px] sm:max-w-[160px] md:max-w-[200px] ${
              email.unread
                ? "font-medium text-slate-900 dark:text-slate-100"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {email.subject}
          </span>
          <span className="text-slate-400 dark:text-slate-500 text-sm truncate min-w-0 flex-1 max-w-[140px] sm:max-w-[200px] md:max-w-[300px]">
            - {email.preview}
          </span>
          {email.attachments && (
            <Paperclip className="w-4 h-4 text-slate-400 flex-shrink-0 ml-auto" />
          )}
        </div>
      </div>
    </div>
  );
};
