/**
 * @file UserOverridesTab.tsx
 * @description Direct per-user ALLOW and explicit DENY permission exception manager.
 *
 * @module features/administration/users/components/UserOverridesTab
 */

import React, { useState } from "react";
import {
  Alert,
  AlertDescription,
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
import { formatDataScopeLabel, formatPolicyEffectLabel } from "@/lib/display-labels";
import {
  type DataScope,
  useCreateOverride,
  useDeleteOverride,
  useOverrides,
  usePermissionCatalog,
} from "@/lib/hooks/use-enterprise-iam";

export const UserOverridesTab: React.FC<{ userId: string }> = ({ userId }) => {
  const { data: overrides = [] } = useOverrides(userId);
  const { data: catalog = [] } = usePermissionCatalog();
  const createMutation = useCreateOverride();
  const deleteMutation = useDeleteOverride();

  const [permission, setPermission] = useState(catalog[0]?.key || "billing.invoice.read");
  const [effect, setEffect] = useState<"ALLOW" | "DENY">("DENY");
  const [dataScope, setDataScope] = useState<DataScope>("TENANT");
  const [validUntil, setValidUntil] = useState("");
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setErrorMsg("Provide an audit justification of at least 5 characters.");
      return;
    }
    setErrorMsg("");
    try {
      await createMutation.mutateAsync({
        userId,
        permission,
        effect,
        dataScope,
        validUntil: validUntil ? new Date(validUntil).toISOString() : null,
        reason: reason.trim(),
      });
      setReason("");
      setValidUntil("");
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Failed to save override";
      setErrorMsg(msg);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xs space-y-3 bg-slate-50/40 dark:bg-slate-900/30">
        {errorMsg && (
          <Alert variant="destructive" className="py-2 px-3 bg-rose-50 border-rose-200 rounded-xs">
            <AlertDescription className="text-xs text-rose-700">{errorMsg}</AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="space-y-1 sm:col-span-2">
            <Label className="text-[11px]">Permission</Label>
            <Select value={permission} onValueChange={setPermission}>
              <SelectTrigger className="h-8 text-xs font-mono rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-60">
                {catalog.map((c) => (
                  <SelectItem key={c.key} value={c.key} className="text-xs font-mono">
                    {c.key} ({c.module})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px]">Rule Effect</Label>
            <Select value={effect} onValueChange={(v) => setEffect(v as "ALLOW" | "DENY")}>
              <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="DENY" className="text-xs text-rose-600 font-semibold">Explicit DENY</SelectItem>
                <SelectItem value="ALLOW" className="text-xs text-emerald-600 font-semibold">Direct ALLOW</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px]">Data Scope</Label>
            <Select value={dataScope} onValueChange={(v) => setDataScope(v as DataScope)}>
              <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="TENANT" className="text-xs">TENANT</SelectItem>
                <SelectItem value="ASSIGNED_BRANCHES" className="text-xs">ASSIGNED_BRANCHES</SelectItem>
                <SelectItem value="ASSIGNED_PATIENTS" className="text-xs">ASSIGNED_PATIENTS</SelectItem>
                <SelectItem value="OWN_RECORD" className="text-xs">OWN_RECORD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px]">Expires At (Optional)</Label>
            <Input type="datetime-local" className="h-8 text-xs rounded-xs" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px]">Audit Reason <span className="text-rose-500">*</span></Label>
            <Input className="h-8 text-xs rounded-xs" placeholder="Exception reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={createMutation.isPending} className="h-8 text-xs bg-primary text-white">
            {createMutation.isPending ? "Saving..." : "Add Permission Override"}
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {overrides.length === 0 ? (
          <p className="text-xs text-slate-500">No direct permission overrides configured for this user.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs">
            {overrides.map((ov) => (
              <div key={ov.id} className="flex items-center justify-between px-3 py-2 text-xs gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] ${ov.effect === "DENY" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
                      {formatPolicyEffectLabel(ov.effect)}
                    </Badge>
                    <span className="font-mono font-semibold truncate">{ov.permission}</span>
                    <Badge variant="outline" className="text-[10px]">{formatDataScopeLabel(ov.dataScope)}</Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{ov.reason}</p>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => deleteMutation.mutate(ov.id)} className="h-7 w-7 text-rose-600 shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
