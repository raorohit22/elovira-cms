/**
 * @file FieldPermissionsDrawer.tsx
 * @description Column/Field-level security drawer for PermLevel (0-9) redaction rules per entity.
 *
 * @module features/administration/roles-permissions/components/FieldPermissionsDrawer
 */

import React, { useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@elovira/ui";
import { useFieldPermissions, useSetFieldPermission } from "@/lib/hooks/use-enterprise-iam";

const ENTITY_TYPES = ["Patient", "Encounter", "Prescription", "Invoice", "Employee"];

export interface FieldPermissionsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleId: string;
  roleName: string;
}

export const FieldPermissionsDrawer: React.FC<FieldPermissionsDrawerProps> = ({
  open,
  onOpenChange,
  roleId,
  roleName,
}) => {
  const [entityType, setEntityType] = useState("Patient");
  const [fieldName, setFieldName] = useState("");
  const [permLevel, setPermLevel] = useState(2);
  const [allowRead, setAllowRead] = useState(true);
  const [allowWrite, setAllowWrite] = useState(false);

  const { data: rules = [] } = useFieldPermissions(entityType);
  const setRuleMutation = useSetFieldPermission();

  const roleRules = rules.filter((r) => r.roleId === roleId);

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldName.trim() || !roleId) return;
    await setRuleMutation.mutateAsync({
      roleId,
      entityType,
      fieldName: fieldName.trim(),
      permLevel,
      allowRead,
      allowWrite,
    });
    setFieldName("");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <SheetTitle className="text-base font-bold">
            Field-Level Security ({roleName})
          </SheetTitle>
          <SheetDescription className="text-xs">
            Configure column redaction & write protection for sensitive clinical and billing fields.
          </SheetDescription>
        </SheetHeader>

        <div className="py-4 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Entity Model</Label>
            <Select value={entityType} onValueChange={setEntityType}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ENTITY_TYPES.map((e) => (
                  <SelectItem key={e} value={e} className="text-xs">{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <form onSubmit={handleAddRule} className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xs space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-[11px]">Field Name</Label>
                <Input
                  className="h-8 text-xs rounded-xs font-mono"
                  placeholder="e.g. ssn, diagnosisNotes"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">PermLevel (0-9)</Label>
                <Input
                  type="number"
                  min={0}
                  max={9}
                  className="h-8 text-xs rounded-xs"
                  value={permLevel}
                  onChange={(e) => setPermLevel(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <Label className="flex items-center gap-1.5 cursor-pointer">
                <Checkbox checked={allowRead} onCheckedChange={(c) => setAllowRead(c === true)} />
                Allow Read
              </Label>
              <Label className="flex items-center gap-1.5 cursor-pointer">
                <Checkbox checked={allowWrite} onCheckedChange={(c) => setAllowWrite(c === true)} />
                Allow Write
              </Label>
            </div>

            <Button type="submit" size="sm" disabled={setRuleMutation.isPending} className="h-8 text-xs bg-primary text-white w-full">
              {setRuleMutation.isPending ? "Saving..." : "Apply Field Policy"}
            </Button>
          </form>

          <div className="space-y-2">
            <h6 className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Active Rules on {entityType} ({roleRules.length})
            </h6>
            {roleRules.length === 0 ? (
              <p className="text-xs text-slate-500">All fields default to Level 0 standard visibility for this role.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs">
                {roleRules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between px-3 py-2 text-xs">
                    <div>
                      <span className="font-mono font-semibold">{rule.fieldName}</span>
                      <span className="ml-2 text-[11px] text-slate-500">Level {rule.permLevel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[10px]">
                        Read: {rule.allowRead ? "Yes" : "Redacted"}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        Write: {rule.allowWrite ? "Yes" : "Locked"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
