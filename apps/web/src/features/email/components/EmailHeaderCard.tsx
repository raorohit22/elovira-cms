import React from "react";
import type { LucideIcon } from "lucide-react";
import { CornerUpLeft, ChevronsLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Email } from "../types/email";

/* ─── Types & Config ───────────────────────────────────── */

export interface EmailHeaderCardProps {
  email: Email;
}

interface ActionItem {
  icon: LucideIcon;
  label: string;
}

const HEADER_INLINE_ACTIONS: ActionItem[] = [
  { icon: CornerUpLeft, label: "Reply" },
  { icon: ChevronsLeft, label: "Reply All" },
  { icon: Printer, label: "Print" },
];

const ICON_BTN_CLASS =
  "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-colors";

/**
 * EmailHeaderCard Component
 *
 * Displays sender identity, subject, timestamp, inline action buttons,
 * and meta recipients (From, To, Cc).
 */
export const EmailHeaderCard: React.FC<EmailHeaderCardProps> = ({ email }) => {
  const metaFields = [
    { label: "From", value: email.from || email.sender },
    { label: "To", value: email.to || "James Hong" },
    { label: "Cc", value: email.cc || "Justin Lapointe" },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 sm:p-5 mb-4 shadow-xs">
      {/* Sender Information & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 shrink-0">
            <AvatarImage src={email.avatar} alt={email.sender} />
            <AvatarFallback className={email.color}>
              {email.initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
              {email.sender}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-0">
              Subject: {email.subject}
            </p>
          </div>
        </div>

        {/* Timestamp & Inline Quick Actions */}
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
          <span className="text-xs sm:text-sm whitespace-nowrap">
            {email.time}
          </span>
          <div className="flex items-center gap-1">
            {HEADER_INLINE_ACTIONS.map(({ icon: Icon, label }) => (
              <Button
                key={label}
                variant="outline"
                size="icon-sm"
                className={ICON_BTN_CLASS}
                data-title={label}
              >
                <Icon className="w-4 h-4" />
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Meta Address Details (From, To, Cc) */}
      <div className="pt-3 flex flex-wrap gap-4 text-xs sm:text-sm">
        {metaFields.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="text-slate-400">{label}:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
