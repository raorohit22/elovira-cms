/**
 * @file UserDelegationsTab.tsx
 * @description Manage time-bound permission delegations for a user with instant revocation.
 *
 * @module features/administration/users/components/UserDelegationsTab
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
import {
  useCreateDelegation,
  useDelegations,
  usePermissionCatalog,
  useRevokeDelegation,
} from "@/lib/hooks/use-enterprise-iam";

export const UserDelegationsTab: React.FC<{ userId: string }> = ({ userId }) => {
  const { data: delegations = [] } = useDelegations(userId);
  const { data: catalog = [] } = usePermissionCatalog();
  const createMutation = useCreateDelegation();
  const revokeMutation = useRevokeDelegation();

  const [selectedPerm, setSelectedPerm] = useState(catalog[0]?.key || "appointments.appointment.read");
  const [validUntil, setValidUntil] = useState("");
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleDelegate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validUntil) {
      setErrorMsg("Expiration timestamp is required.");
      return;
    }
    setErrorMsg("");
    try {
      await createMutation.mutateAsync({
        delegateeUserId: userId,
        permissions: [selectedPerm],
        validUntil: new Date(validUntil).toISOString(),
        reason: reason.trim() || "Temporary duty coverage",
      });
      setReason("");
      setValidUntil("");
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Delegation failed";
      setErrorMsg(msg);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleDelegate} className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xs space-y-3 bg-slate-50/40 dark:bg-slate-900/30">
        {errorMsg && (
          <Alert variant="destructive" className="py-2 px-3 bg-rose-50 border-rose-200 rounded-xs">
            <AlertDescription className="text-xs text-rose-700">{errorMsg}</AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px]">Permission to Delegate</Label>
            <Select value={selectedPerm} onValueChange={setSelectedPerm}>
              <SelectTrigger className="h-8 text-xs font-mono rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-60">
                {catalog.map((c) => (
                  <SelectItem key={c.key} value={c.key} className="text-xs font-mono">
                    {c.key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px]">Valid Until <span className="text-rose-500">*</span></Label>
            <Input type="datetime-local" className="h-8 text-xs rounded-xs" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} required />
          </div>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <Label className="text-[11px]">Coverage Reason <span className="text-rose-500">*</span></Label>
            <Input className="h-8 text-xs rounded-xs" placeholder="e.g. Weekend OPD shift handover" value={reason} onChange={(e) => setReason(e.target.value)} minLength={5} required />
          </div>
          <Button type="submit" size="sm" disabled={createMutation.isPending} className="h-8 text-xs bg-primary text-white">
            Grant Delegation
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {delegations.length === 0 ? (
          <p className="text-xs text-slate-500">No active or historical delegations for this user.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs">
            {delegations.map((del) => {
              const expired = new Date(del.validUntil) <= new Date();
              const revoked = Boolean(del.revokedAt);
              return (
                <div key={del.id} className="flex items-center justify-between px-3 py-2 text-xs gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="text-[10px]">
                        {revoked ? "Revoked" : expired ? "Expired" : "Active"}
                      </Badge>
                      <span className="font-mono font-semibold">{del.permissions.join(", ")}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      By {del.delegatorName || del.delegatorUserId} until {new Date(del.validUntil).toLocaleString()} - {del.reason}
                    </p>
                  </div>
                  {!revoked && !expired && (
                    <Button type="button" variant="outline" size="sm" onClick={() => revokeMutation.mutate(del.id)} className="h-7 text-xs text-rose-600">
                      Revoke
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
