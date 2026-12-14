/**
 * @file CompareRolesModal.tsx
 * @description Side-by-side comparison of direct + inherited effective permissions between two roles.
 *
 * @module features/administration/roles-permissions/components/CompareRolesModal
 */

import React, { useState } from "react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useCompareRoles, type ExtendedRole } from "@/lib/hooks/use-enterprise-iam";

export interface CompareRolesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: ExtendedRole[];
}

export const CompareRolesModal: React.FC<CompareRolesModalProps> = ({
  open,
  onOpenChange,
  roles,
}) => {
  const [roleA, setRoleA] = useState(roles[0]?.id || "");
  const [roleB, setRoleB] = useState(roles[1]?.id || roles[0]?.id || "");
  const { data, isLoading } = useCompareRoles(roleA, roleB);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-3xl p-0 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            Compare Role Permissions
          </DialogTitle>
        </DialogHeader>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Baseline Role A</Label>
              <Select value={roleA} onValueChange={setRoleA}>
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue placeholder="Choose Role A" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id} className="text-xs">
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Comparison Role B</Label>
              <Select value={roleB} onValueChange={setRoleB}>
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue placeholder="Choose Role B" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id} className="text-xs">
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <p className="text-xs text-slate-500 py-6 text-center">Calculating inherited DAG diff...</p>
          ) : data ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Only in {data.roleA.name}</span>
                  <Badge variant="outline" className="text-[10px]">{data.onlyInA.length}</Badge>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1 font-mono text-[11px] text-amber-700 dark:text-amber-400">
                  {data.onlyInA.map((p) => <div key={p} className="truncate">{p}</div>)}
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Shared Permissions</span>
                  <Badge variant="outline" className="text-[10px]">{data.shared.length}</Badge>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {data.shared.map((p) => <div key={p} className="truncate">{p}</div>)}
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Only in {data.roleB.name}</span>
                  <Badge variant="outline" className="text-[10px]">{data.onlyInB.length}</Badge>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1 font-mono text-[11px] text-indigo-700 dark:text-indigo-400">
                  {data.onlyInB.map((p) => <div key={p} className="truncate">{p}</div>)}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
