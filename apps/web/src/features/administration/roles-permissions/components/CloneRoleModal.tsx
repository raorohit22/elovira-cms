/**
 * @file CloneRoleModal.tsx
 * @description Modal dialog to clone an existing role, customize landing route, and preserve inheritance.
 *
 * @module features/administration/roles-permissions/components/CloneRoleModal
 */

import React, { useState } from "react";
import {
  Alert,
  AlertDescription,
  Button,
  Checkbox,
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
import type { RoleItem } from "../types/role";

export interface CloneRoleModalProps {
  role: RoleItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClone: (payload: {
    roleId: string;
    name: string;
    description?: string;
    landingRoute: string;
    cloneInheritance: boolean;
  }) => Promise<void>;
}

const LANDING_ROUTE_OPTIONS = [
  { label: "Unified Command Center (/)", value: "/" },
  { label: "Clinical Operations View (/?view=clinical)", value: "/?view=clinical" },
  { label: "Front Desk View (/?view=front-desk)", value: "/?view=front-desk" },
  { label: "Pharmacy & Inventory View (/?view=pharmacy)", value: "/?view=pharmacy" },
  { label: "Financial Overview View (/?view=financial)", value: "/?view=financial" },
  { label: "Laboratory & RIS (/clinical/lab-tests)", value: "/clinical/lab-tests" },
];

export const CloneRoleModal: React.FC<CloneRoleModalProps> = ({
  role,
  open,
  onOpenChange,
  onClone,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [landingRoute, setLandingRoute] = useState(role?.landingRoute || "/");
  const [cloneInheritance, setCloneInheritance] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!role) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErrorMsg("");
    setSubmitting(true);
    try {
      await onClone({
        roleId: role.id,
        name: name.trim(),
        description: description.trim() || `Cloned from ${role.name}`,
        landingRoute,
        cloneInheritance,
      });
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Clone failed";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-0 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            Clone Role: {role.name}
          </DialogTitle>
        </DialogHeader>

        <form id="clone-role-form" onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <Alert variant="destructive" className="py-2.5 px-3 bg-rose-50 border-rose-200 rounded-xs">
              <AlertDescription className="text-xs text-rose-700">{errorMsg}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              New Role Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              className="text-xs h-9 rounded-xs"
              placeholder={`e.g. Senior ${role.name}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Description</Label>
            <Input
              className="text-xs h-9 rounded-xs"
              placeholder="Role scope and clinical responsibilities"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Default Landing Route</Label>
            <Select value={landingRoute} onValueChange={setLandingRoute}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select landing dashboard" />
              </SelectTrigger>
              <SelectContent>
                {LANDING_ROUTE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <Checkbox checked={cloneInheritance} onCheckedChange={(c) => setCloneInheritance(c === true)} />
            Clone parent role inheritance links
          </Label>
        </form>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-row justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="clone-role-form" size="sm" disabled={submitting} className="bg-primary text-white">
            {submitting ? "Cloning..." : "Create Cloned Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
