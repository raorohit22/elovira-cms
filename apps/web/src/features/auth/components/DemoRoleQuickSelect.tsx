/**
 * @file DemoRoleQuickSelect.tsx
 * @description Compact role selector panel on the login screen for fast multi-role
 * RBAC verification. Clicking any role chip populates email and password fields cleanly.
 *
 * @module features/auth/components/DemoRoleQuickSelect
 */

import React from "react";
import { UserCheck } from "lucide-react";
import { Button } from "@elovira/ui";
import { cn } from "@/lib/utils";
import { DEMO_ACCOUNT_PRESETS } from "../constants/demo-accounts";

export interface DemoRoleQuickSelectProps {
  /** Active email input value used to highlight the selected role chip. */
  selectedEmail: string;
  /** Callback invoked with the chosen account credentials to auto-fill login inputs. */
  onSelect: (email: string, password: string) => void;
}

/**
 * Renders one-click demo credential selector chips inside the sign-in form.
 */
export const DemoRoleQuickSelect: React.FC<DemoRoleQuickSelectProps> = ({
  selectedEmail,
  onSelect,
}) => {
  if (import.meta.env.VITE_HIDE_DEMO_LOGIN === "true") {
    return null;
  }

  return (
    <div
      className="mb-4 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5"
      aria-label="Quick role login auto-fill"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          <UserCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          Quick Role Fill
        </span>
        <span className="text-[10px] text-slate-400">Click role to auto-fill</span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {DEMO_ACCOUNT_PRESETS.map((preset) => {
          const isSelected = selectedEmail.trim().toLowerCase() === preset.email;
          return (
            <Button
              key={preset.id}
              type="button"
              variant="outline"
              size="xs"
              aria-pressed={isSelected}
              onClick={() => onSelect(preset.email, preset.credential)}
              title={`${preset.label} (${preset.email})`}
              className={cn(
                "w-full h-auto px-2 py-1.5 rounded-xs text-[11px] font-medium truncate justify-center",
                isSelected
                  ? "border-primary bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/20"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-primary/50 hover:text-primary",
              )}
            >
              {preset.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};
