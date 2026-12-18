/**
 * @file RoleInheritanceModal.tsx
 * @description Modal to configure DAG parent inheritance and selective permission subsets for a role.
 *
 * @module features/administration/roles-permissions/components/RoleInheritanceModal
 */

import React, { useState } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import type { ExtendedRole, RoleInheritanceSpec } from "@/lib/hooks/use-enterprise-iam";

export interface RoleInheritanceModalProps {
  role: ExtendedRole | null;
  allRoles: ExtendedRole[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (
    roleId: string,
    parents: Array<Omit<RoleInheritanceSpec, "roleId" | "id" | "parentRoleName">>,
  ) => Promise<void>;
}

interface DraftEdge {
  parentRoleId: string;
  inheritMode: "ALL" | "SELECTED";
  includedPermissions: string[];
  excludedPermissions: string[];
}

export const RoleInheritanceModal: React.FC<RoleInheritanceModalProps> = ({
  role,
  allRoles,
  open,
  onOpenChange,
  onSave,
}) => {
  const [draftState, setDraftState] = useState<{ roleId: string; edges: DraftEdge[] } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  if (!role) return null;

  const edges: DraftEdge[] =
    draftState && draftState.roleId === role.id
      ? draftState.edges
      : (role.inheritedParents || []).map((p) => ({
          parentRoleId: p.parentRoleId,
          inheritMode: p.inheritMode,
          includedPermissions: [...p.includedPermissions],
          excludedPermissions: [...p.excludedPermissions],
        }));

  const setEdges = (updater: (prev: DraftEdge[]) => DraftEdge[]) => {
    setDraftState({ roleId: role.id, edges: updater(edges) });
  };

  const candidateParents = allRoles.filter(
    (r) => r.id !== role.id && r.id !== "role_superadmin",
  );

  const toggleParent = (parentId: string, enabled: boolean) => {
    setEdges((prev) =>
      enabled
        ? [...prev, { parentRoleId: parentId, inheritMode: "ALL", includedPermissions: [], excludedPermissions: [] }]
        : prev.filter((e) => e.parentRoleId !== parentId),
    );
  };

  const updateMode = (parentId: string, mode: "ALL" | "SELECTED") => {
    setEdges((prev) =>
      prev.map((e) => (e.parentRoleId === parentId ? { ...e, inheritMode: mode } : e)),
    );
  };

  const toggleIncludedPerm = (parentId: string, perm: string, checked: boolean) => {
    setEdges((prev) =>
      prev.map((e) => {
        if (e.parentRoleId !== parentId) return e;
        const next = checked
          ? Array.from(new Set([...e.includedPermissions, perm]))
          : e.includedPermissions.filter((p) => p !== perm);
        return { ...e, includedPermissions: next };
      }),
    );
  };

  const handleSave = async () => {
    setErrorMsg("");
    setSaving(true);
    try {
      await onSave(role.id, edges);
      setDraftState(null);
      onOpenChange(false);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Inheritance update rejected (check for cycles)";
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-xl p-0 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            Role Inheritance DAG: {role.name}
          </DialogTitle>
        </DialogHeader>

        <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
          {errorMsg && (
            <Alert variant="destructive" className="py-2.5 px-3 bg-rose-50 border-rose-200 rounded-xs">
              <AlertDescription className="text-xs text-rose-700">{errorMsg}</AlertDescription>
            </Alert>
          )}
          <p className="text-xs text-slate-500">
            Select parent roles whose permissions this role inherits. Circular inheritance and SuperAdmin platform wildcards are automatically blocked.
          </p>

          <div className="space-y-2.5">
            {candidateParents.map((parent) => {
              const draft = edges.find((e) => e.parentRoleId === parent.id);
              const enabled = Boolean(draft);
              return (
                <div key={parent.id} className="border border-slate-200 dark:border-slate-800 rounded-xs p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox checked={enabled} onCheckedChange={(c) => toggleParent(parent.id, c === true)} />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">{parent.name}</span>
                      <Badge variant="outline" className="text-[10px] rounded-xs">
                        {parent.permissions.length} grants
                      </Badge>
                    </Label>
                    {enabled && draft && (
                      <Select value={draft.inheritMode} onValueChange={(v) => updateMode(parent.id, v as "ALL" | "SELECTED")}>
                        <SelectTrigger className="h-7 w-40 text-xs rounded-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ALL" className="text-xs">Inherit All Grants</SelectItem>
                          <SelectItem value="SELECTED" className="text-xs">Selected Subset Only</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {enabled && draft?.inheritMode === "SELECTED" && (
                    <div className="pl-6 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                      {parent.permissions.map((perm) => (
                        <Label key={perm} className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 cursor-pointer">
                          <Checkbox
                            checked={draft.includedPermissions.includes(perm)}
                            onCheckedChange={(c) => toggleIncludedPerm(parent.id, perm, c === true)}
                          />
                          <span className="truncate">{perm}</span>
                        </Label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-row justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" size="sm" disabled={saving} onClick={handleSave} className="bg-primary text-white">
            {saving ? "Validating DAG..." : "Save Inheritance"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
