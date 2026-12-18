/**
 * @file BreakGlassModal.tsx
 * @description Audited Emergency Break-Glass Patient Access Activation Modal.
 *
 * @module features/clinic/patients/components/BreakGlassModal
 */

import React, { useState } from "react";
import {
  Alert,
  AlertDescription,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { ShieldAlert } from "lucide-react";
import { useActivateBreakGlass } from "@/lib/hooks/use-enterprise-governance";

export interface BreakGlassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  onActivated?: () => void;
}

export const BreakGlassModal: React.FC<BreakGlassModalProps> = ({
  open,
  onOpenChange,
  patientId,
  onActivated,
}) => {
  const activate = useActivateBreakGlass();
  const [category, setCategory] = useState("ACUTE_TRAUMA");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 15) {
      setErrorMsg("Enter a clinical emergency justification of at least 15 characters.");
      return;
    }
    setErrorMsg("");
    try {
      await activate.mutateAsync({
        patientId,
        emergencyCategory: category,
        reason: reason.trim(),
        durationMinutes: Number(durationMinutes),
      });
      setReason("");
      onOpenChange(false);
      onActivated?.();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Unable to activate Break-Glass access";
      setErrorMsg(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-0 overflow-hidden rounded-xs border border-amber-300 dark:border-amber-800 shadow-xs">
        <DialogHeader className="p-5 bg-amber-50/70 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900">
          <DialogTitle className="text-base font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600" />
            Emergency Break-Glass Access
          </DialogTitle>
        </DialogHeader>

        <form id="break-glass-form" onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <Alert variant="destructive" className="py-2.5 px-3 bg-rose-50 border-rose-200 rounded-xs">
              <AlertDescription className="text-xs text-rose-700">{errorMsg}</AlertDescription>
            </Alert>
          )}
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Activating Break-Glass grants temporary, audited read-only access to restricted clinical chart data for this patient. Every view is logged for compliance officer review.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Emergency Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACUTE_TRAUMA" className="text-xs">Acute Trauma</SelectItem>
                  <SelectItem value="CODE_BLUE" className="text-xs">Code Blue / Resuscitation</SelectItem>
                  <SelectItem value="ANAPHYLAXIS" className="text-xs">Anaphylaxis / Critical</SelectItem>
                  <SelectItem value="URGENT_CONSULT" className="text-xs">Urgent Coverage Consult</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Access Window</Label>
              <Select value={durationMinutes} onValueChange={setDurationMinutes}>
                <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="15" className="text-xs">15 Minutes</SelectItem>
                  <SelectItem value="30" className="text-xs">30 Minutes</SelectItem>
                  <SelectItem value="60" className="text-xs">60 Minutes</SelectItem>
                  <SelectItem value="120" className="text-xs">120 Minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Clinical Emergency Justification (Min 15 chars) <span className="text-rose-500">*</span></Label>
            <Input
              className="h-9 text-xs rounded-xs"
              placeholder="e.g. Unconscious triage admission requiring allergy check"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
        </form>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="break-glass-form" size="sm" disabled={activate.isPending} className="bg-amber-600 hover:bg-amber-700 text-white text-xs">
            {activate.isPending ? "Activating Audit..." : "Activate Break-Glass"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
