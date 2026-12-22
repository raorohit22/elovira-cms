/**
 * @file AccessSimulatorPanel.tsx
 * @description Live policy decision simulator testing RBAC, Inheritance DAG, DENY overrides, ABAC, ReBAC & Break-Glass.
 *
 * @module features/administration/iam-console/components/AccessSimulatorPanel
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
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useRoles, useUsers } from "@/lib/hooks/use-users";
import { resolveRoleTokensToNames } from "@/lib/role-display";
import { usePermissionCatalog } from "@/lib/hooks/use-enterprise-iam";
import { useSimulateAccess } from "@/lib/hooks/use-enterprise-governance";
import { useClinicBranches } from "@/lib/hooks/use-geographic";
import { useDepartments } from "@/lib/hooks/use-departments";

export const AccessSimulatorPanel: React.FC = () => {
  const { data: usersRes } = useUsers(1, 50);
  const { data: rbacRoles = [] } = useRoles();
  const { data: catalog = [] } = usePermissionCatalog();
  const { data: branches = [] } = useClinicBranches();
  const { data: departments = [] } = useDepartments();
  const simulate = useSimulateAccess();

  const users = usersRes?.data || [];
  const [userId, setUserId] = useState("");
  const [permission, setPermission] = useState("patients.patient.read");
  const [branchId, setBranchId] = useState("__NONE__");
  const [departmentId, setDepartmentId] = useState("__NONE__");
  const [patientId, setPatientId] = useState("");
  const [resourceStatus, setResourceStatus] = useState("__NONE__");
  const [utcHour, setUtcHour] = useState("");

  const activeUserId = userId || users[0]?.id || "";

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) return;
    await simulate.mutateAsync({
      userId: activeUserId,
      permission,
      branchId: branchId === "__NONE__" ? undefined : branchId,
      departmentId: departmentId === "__NONE__" ? undefined : departmentId,
      patientId: patientId.trim() || undefined,
      resourceStatus: resourceStatus === "__NONE__" ? undefined : resourceStatus,
      simulateUtcHour: utcHour !== "" ? Number(utcHour) : undefined,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form onSubmit={handleRun} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3.5 shadow-xs">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">Simulation Context</h5>

        <div className="space-y-1">
          <Label className="text-xs">Target User Identity</Label>
          <Select value={activeUserId} onValueChange={setUserId}>
            <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue placeholder="Choose user" /></SelectTrigger>
            <SelectContent className="max-h-60">
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id} className="text-xs">
                  {u.fullName} ({u.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Requested Permission</Label>
          <Select value={permission} onValueChange={setPermission}>
            <SelectTrigger className="h-9 text-xs font-mono rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-60">
              {catalog.map((c) => (
                <SelectItem key={c.key} value={c.key} className="text-xs font-mono">
                  {c.key} - {c.module}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label className="text-xs">Branch Context</Label>
            <Select value={branchId} onValueChange={setBranchId}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__NONE__" className="text-xs">Unspecified</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id} className="text-xs">{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Department</Label>
            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__NONE__" className="text-xs">Unspecified</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <Label className="text-xs">Patient ID</Label>
            <Input className="h-9 text-xs font-mono rounded-xs" placeholder="pat_..." value={patientId} onChange={(e) => setPatientId(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Status Attr</Label>
            <Select value={resourceStatus} onValueChange={setResourceStatus}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__NONE__" className="text-xs">Any</SelectItem>
                <SelectItem value="OPEN" className="text-xs">OPEN</SelectItem>
                <SelectItem value="SIGNED" className="text-xs">SIGNED</SelectItem>
                <SelectItem value="CLOSED" className="text-xs">CLOSED</SelectItem>
                <SelectItem value="LOCKED" className="text-xs">LOCKED</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">UTC Hour</Label>
            <Input type="number" min={0} max={23} className="h-9 text-xs rounded-xs" placeholder="0-23" value={utcHour} onChange={(e) => setUtcHour(e.target.value)} />
          </div>
        </div>

        <Button type="submit" disabled={simulate.isPending || !activeUserId} className="w-full h-9 text-xs bg-primary text-white">
          {simulate.isPending ? "Evaluating Policy Engine..." : "Simulate Access Decision"}
        </Button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-5 shadow-xs space-y-4">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">Policy Decision Trace</h5>
        {!simulate.data ? (
          <p className="text-xs text-slate-500 py-8 text-center">
            Configure user, permission, and environmental context on the left to inspect deterministic access evaluation.
          </p>
        ) : (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 p-4 rounded-xs border ${simulate.data.allowed ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"}`}>
              {simulate.data.allowed ? <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5" /> : <ShieldAlert className="w-5 h-5 text-rose-600 mt-0.5" />}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{simulate.data.allowed ? "ACCESS ALLOWED" : "ACCESS DENIED"}</span>
                  <Badge variant="outline" className="font-mono text-[10px]">{simulate.data.decisionCode}</Badge>
                </div>
                <p className="text-xs mt-1">{simulate.data.reason}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs">
                <span className="text-slate-500 block text-[11px]">Applied Data Scope</span>
                <span className="font-mono font-bold">{simulate.data.dataScopeApplied}</span>
              </div>
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs">
                <span className="text-slate-500 block text-[11px]">Matched Roles</span>
                <span className="font-semibold">
                  {resolveRoleTokensToNames(
                    simulate.data.matchedRoles,
                    simulate.data.matchedRoleNames,
                    rbacRoles,
                  ).join(", ") || "None"}
                </span>
              </div>
            </div>

            {(simulate.data.inheritanceChainNames?.length || simulate.data.inheritanceChain.length) > 0 && (
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs text-xs space-y-1">
                <span className="text-slate-500 block text-[11px]">Role Inheritance Chain</span>
                <div className="font-medium text-sky-700">
                  {(simulate.data.inheritanceChainNames?.length
                    ? simulate.data.inheritanceChainNames
                    : simulate.data.inheritanceChain
                  ).join(" -> ")}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
