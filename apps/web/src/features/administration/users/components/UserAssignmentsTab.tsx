/**
 * @file UserAssignmentsTab.tsx
 * @description Scoped multi-role assignment editor (Role x Branch x Department x Validity dates).
 *
 * @module features/administration/users/components/UserAssignmentsTab
 */

import React, { useState } from "react";
import {
  Badge,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { Plus, Trash2 } from "lucide-react";
import {
  useExtendedRoles,
  useSetUserAssignments,
  useUserAssignments,
} from "@/lib/hooks/use-enterprise-iam";
import { useClinicBranches } from "@/lib/hooks/use-geographic";
import { useDepartments } from "@/lib/hooks/use-departments";

interface DraftAssignment {
  roleId: string;
  branchId: string;
  departmentId: string;
  validUntil: string;
  reason: string;
}

export const UserAssignmentsTab: React.FC<{ userId: string }> = ({ userId }) => {
  const { data: existing = [], isLoading } = useUserAssignments(userId);
  const { data: roles = [] } = useExtendedRoles();
  const { data: branches = [] } = useClinicBranches();
  const { data: departments = [] } = useDepartments();
  const saveMutation = useSetUserAssignments();

  const [draftState, setDraftState] = useState<{ userId: string; rows: DraftAssignment[] } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const rows: DraftAssignment[] =
    draftState && draftState.userId === userId
      ? draftState.rows
      : existing.map((a) => ({
          roleId: a.roleId,
          branchId: a.branchId || "__ALL__",
          departmentId: a.departmentId || "__ALL__",
          validUntil: a.validUntil ? a.validUntil.slice(0, 16) : "",
          reason: a.reason || "",
        }));

  const setRows = (updater: (prev: DraftAssignment[]) => DraftAssignment[]) => {
    setDraftState({ userId, rows: updater(rows) });
  };

  const assignableRoles = roles.filter((r) => r.isActive && r.id !== "role_superadmin");

  const handleAddRow = () => {
    const defaultRole = assignableRoles[0]?.id || "role_member";
    setRows((prev) => [
      ...prev,
      { roleId: defaultRole, branchId: "__ALL__", departmentId: "__ALL__", validUntil: "", reason: "" },
    ]);
  };

  const handleSave = async () => {
    setFeedback(null);
    if (rows.length === 0) {
      setFeedback({ type: "err", text: "Keep at least one active role assignment." });
      return;
    }
    try {
      await saveMutation.mutateAsync({
        userId,
        assignments: rows.map((r) => ({
          roleId: r.roleId,
          branchId: r.branchId === "__ALL__" ? null : r.branchId,
          departmentId: r.departmentId === "__ALL__" ? null : r.departmentId,
          validUntil: r.validUntil ? new Date(r.validUntil).toISOString() : null,
          reason: r.reason.trim() || undefined,
        })),
      });
      setDraftState(null);
      setFeedback({ type: "ok", text: "Scoped role assignments updated and cache invalidated." });
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Save failed";
      setFeedback({ type: "err", text: msg });
    }
  };

  if (isLoading) return <p className="text-xs text-slate-500 py-4">Loading scoped role assignments...</p>;

  return (
    <div className="space-y-4">
      {feedback && (
        <div className={`p-2.5 text-xs rounded-xs border ${feedback.type === "ok" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
          {feedback.text}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">
          Assign multiple roles scoped by clinic branch, department, and optional expiry date.
        </span>
        <Button type="button" variant="outline" size="sm" onClick={handleAddRow} className="h-8 text-xs gap-1">
          <Plus className="w-3.5 h-3.5" /> Add Assignment
        </Button>
      </div>

      <div className="space-y-2.5">
        {rows.map((row, idx) => (
          <div key={idx} className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs space-y-2.5 bg-slate-50/40 dark:bg-slate-900/30">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-[11px]">Role</Label>
                <Select value={row.roleId} onValueChange={(v) => setRows((p) => p.map((x, i) => i === idx ? { ...x, roleId: v } : x))}>
                  <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {assignableRoles.map((r) => (
                      <SelectItem key={r.id} value={r.id} className="text-xs">{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px]">Clinic Branch Scope</Label>
                <Select value={row.branchId} onValueChange={(v) => setRows((p) => p.map((x, i) => i === idx ? { ...x, branchId: v } : x))}>
                  <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__" className="text-xs">All Organization Branches</SelectItem>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id} className="text-xs">{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px]">Department Scope</Label>
                <Select value={row.departmentId} onValueChange={(v) => setRows((p) => p.map((x, i) => i === idx ? { ...x, departmentId: v } : x))}>
                  <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__" className="text-xs">All Departments</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
              <div className="space-y-1">
                <Label className="text-[11px]">Expires At (Optional)</Label>
                <Input
                  type="datetime-local"
                  className="h-8 text-xs rounded-xs"
                  value={row.validUntil}
                  onChange={(e) => setRows((p) => p.map((x, i) => i === idx ? { ...x, validUntil: e.target.value } : x))}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">Justification / Notes</Label>
                <Input
                  className="h-8 text-xs rounded-xs"
                  placeholder="Optional assignment reason"
                  value={row.reason}
                  onChange={(e) => setRows((p) => p.map((x, i) => i === idx ? { ...x, reason: e.target.value } : x))}
                />
              </div>
              <div className="flex justify-end gap-2">
                {row.validUntil && new Date(row.validUntil) <= new Date() && (
                  <Badge variant="outline" className="text-[10px] border-rose-200 text-rose-700">Expired</Badge>
                )}
                <Button type="button" variant="ghost" size="icon" onClick={() => setRows((p) => p.filter((_, i) => i !== idx))} className="h-8 w-8 text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <Button type="button" size="sm" disabled={saveMutation.isPending} onClick={handleSave} className="bg-primary text-white text-xs">
          {saveMutation.isPending ? "Saving..." : "Save Scoped Assignments"}
        </Button>
      </div>
    </div>
  );
};
