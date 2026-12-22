/**
 * @file UserAccessWorkbenchModal.tsx
 * @description Multi-tab enterprise access governance drawer for scoped roles, overrides, delegations, and testing.
 *
 * @module features/administration/users/components/UserAccessWorkbenchModal
 */

import React, { useState } from "react";
import {
  Badge,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@elovira/ui";
import type { User } from "@/lib/hooks/use-users";
import { getDisplayRoleNames } from "@/lib/role-display";
import { UserAssignmentsTab } from "./UserAssignmentsTab";
import { UserOverridesTab } from "./UserOverridesTab";
import { UserDelegationsTab } from "./UserDelegationsTab";

export interface UserAccessWorkbenchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export const UserAccessWorkbenchModal: React.FC<UserAccessWorkbenchModalProps> = ({
  open,
  onOpenChange,
  user,
}) => {
  const [tab, setTab] = useState("assignments");
  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="text-base font-bold">{user.fullName}</SheetTitle>
            {getDisplayRoleNames(user).map((roleName) => (
              <Badge key={roleName} variant="outline" className="text-[10px] border-primary/40 text-primary">
                {roleName}
              </Badge>
            ))}
          </div>
          <SheetDescription className="text-xs font-mono">
            {user.email} - Access Governance & Exception Workbench
          </SheetDescription>
        </SheetHeader>

        <Tabs value={tab} onValueChange={setTab} className="mt-4 space-y-4">
          <TabsList className="grid grid-cols-4 h-9 text-xs">
            <TabsTrigger value="assignments" className="text-xs">Scoped Roles</TabsTrigger>
            <TabsTrigger value="overrides" className="text-xs">Allow/Deny</TabsTrigger>
            <TabsTrigger value="delegations" className="text-xs">Delegations</TabsTrigger>
            <TabsTrigger value="effective" className="text-xs">Effective Grants</TabsTrigger>
          </TabsList>

          <TabsContent value="assignments">
            <UserAssignmentsTab userId={user.id} />
          </TabsContent>
          <TabsContent value="overrides">
            <UserOverridesTab userId={user.id} />
          </TabsContent>
          <TabsContent value="delegations">
            <UserDelegationsTab userId={user.id} />
          </TabsContent>
          <TabsContent value="effective" className="space-y-3">
            <div className="text-xs text-slate-500">
              Active calculated effective permissions ({user.permissions?.length || 0} grants):
            </div>
            <div className="max-h-72 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xs p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
              {(user.permissions || []).map((p) => (
                <div key={p} className="truncate text-slate-700 dark:text-slate-300">{p}</div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};
