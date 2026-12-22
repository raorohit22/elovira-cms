/**
 * @file AbacRebacPoliciesPanel.tsx
 * @description Manage ABAC contextual DENY rules and ReBAC care-team resource relationships.
 *
 * @module features/administration/iam-console/components/AbacRebacPoliciesPanel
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
import { Trash2 } from "lucide-react";
import { formatPolicyEffectLabel, formatRebacRelationLabel } from "@/lib/display-labels";
import {
  useAbacPolicies,
  useDeleteAbacPolicy,
  useDeleteRelationship,
  useRelationships,
  useUpsertAbacPolicy,
  useUpsertRelationship,
} from "@/lib/hooks/use-enterprise-governance";

export const AbacRebacPoliciesPanel: React.FC = () => {
  const { data: policies = [] } = useAbacPolicies();
  const { data: relationships = [] } = useRelationships();
  const upsertPolicy = useUpsertAbacPolicy();
  const deletePolicy = useDeleteAbacPolicy();
  const upsertRel = useUpsertRelationship();
  const deleteRel = useDeleteRelationship();

  const [polName, setPolName] = useState("");
  const [polPerm, setPolPerm] = useState("clinical.encounter.update");
  const [blockedStatus, setBlockedStatus] = useState("CLOSED");

  const [subjectId, setSubjectId] = useState("");
  const [relation, setRelation] = useState("PRIMARY_DOCTOR");
  const [resourceId, setResourceId] = useState("");

  const handleAddPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!polName.trim()) return;
    await upsertPolicy.mutateAsync({
      name: polName.trim(),
      effect: "DENY",
      permissions: [polPerm.trim()],
      conditionExpr: { blockedStatuses: blockedStatus.split(",").map((s) => s.trim()).filter(Boolean) },
      priority: 100,
    });
    setPolName("");
  };

  const handleAddRel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId.trim() || !resourceId.trim()) return;
    await upsertRel.mutateAsync({
      subjectType: "USER",
      subjectId: subjectId.trim(),
      relation,
      resourceType: "PATIENT",
      resourceId: resourceId.trim(),
    });
    setSubjectId("");
    setResourceId("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3 shadow-xs">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">ABAC Attribute Policies ({policies.length})</h5>
        <form onSubmit={handleAddPolicy} className="space-y-2.5 p-3 border border-slate-200 dark:border-slate-800 rounded-xs">
          <div className="space-y-1">
            <Label className="text-[11px]">Policy Name</Label>
            <Input className="h-8 text-xs rounded-xs" placeholder="Lock closed clinical charts" value={polName} onChange={(e) => setPolName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px]">Target Permission</Label>
              <Input className="h-8 text-xs font-mono rounded-xs" value={polPerm} onChange={(e) => setPolPerm(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Blocked Statuses (CSV)</Label>
              <Input className="h-8 text-xs font-mono rounded-xs" value={blockedStatus} onChange={(e) => setBlockedStatus(e.target.value)} />
            </div>
          </div>
          <Button type="submit" size="sm" className="h-8 text-xs bg-primary text-white">Save ABAC Deny Policy</Button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {policies.map((pol) => (
            <div key={pol.id} className="py-2 flex items-center justify-between text-xs">
              <div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] border-rose-200 text-rose-700">
                    {formatPolicyEffectLabel(pol.effect)}
                  </Badge>
                  <span className="font-semibold">{pol.name}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">{pol.permissions.join(", ")}</span>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => deletePolicy.mutate(pol.id)} className="h-7 w-7 text-rose-600">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 space-y-3 shadow-xs">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">ReBAC Resource Relationships ({relationships.length})</h5>
        <form onSubmit={handleAddRel} className="space-y-2.5 p-3 border border-slate-200 dark:border-slate-800 rounded-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px]">User ID</Label>
              <Input className="h-8 text-xs font-mono rounded-xs" placeholder="usr_..." value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Relation</Label>
              <Select value={relation} onValueChange={setRelation}>
                <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRIMARY_DOCTOR" className="text-xs">Primary Doctor</SelectItem>
                  <SelectItem value="CARE_TEAM_NURSE" className="text-xs">Care Team Nurse</SelectItem>
                  <SelectItem value="ASSIGNED_BRANCH_MGR" className="text-xs">Assigned Branch Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Patient ID</Label>
              <Input className="h-8 text-xs font-mono rounded-xs" placeholder="pat_..." value={resourceId} onChange={(e) => setResourceId(e.target.value)} required />
            </div>
          </div>
          <Button type="submit" size="sm" className="h-8 text-xs bg-primary text-white">Bind Care Relationship</Button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {relationships.map((rel) => (
            <div key={rel.id} className="py-2 flex items-center justify-between text-xs">
              <span className="truncate">
                {rel.subjectName || rel.subjectId} — <strong>{formatRebacRelationLabel(rel.relation)}</strong> → {rel.resourceName || rel.resourceId}
              </span>
              <Button type="button" variant="ghost" size="icon" onClick={() => deleteRel.mutate(rel.id)} className="h-7 w-7 text-rose-600 shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
