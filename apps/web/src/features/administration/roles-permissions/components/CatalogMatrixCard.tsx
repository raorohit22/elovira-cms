/**
 * @file CatalogMatrixCard.tsx
 * @description Structured Domain -> Module -> Resource -> Granular Actions + Data Scope matrix.
 *
 * @module features/administration/roles-permissions/components/CatalogMatrixCard
 */

import React, { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { CatalogPermissionSpec, DataScope } from "@/lib/hooks/use-enterprise-iam";

const DATA_SCOPE_OPTIONS: DataScope[] = [
  "TENANT",
  "ALL_BRANCHES",
  "ASSIGNED_BRANCHES",
  "CURRENT_BRANCH",
  "ASSIGNED_DEPARTMENTS",
  "ASSIGNED_PATIENTS",
  "ASSIGNED_APPOINTMENTS",
  "CREATED_BY_USER",
  "OWN_RECORD",
];

const SENSITIVITY_STYLES: Record<string, string> = {
  CLINICAL_PHI: "border-rose-200 text-rose-700 bg-rose-50",
  FINANCIAL: "border-amber-200 text-amber-700 bg-amber-50",
  RESTRICTED_IAM: "border-indigo-200 text-indigo-700 bg-indigo-50",
  STANDARD: "border-slate-200 text-slate-600 bg-slate-50",
};

export interface CatalogMatrixCardProps {
  domain: string;
  items: CatalogPermissionSpec[];
  directGranted: ReadonlySet<string>;
  inheritedMap: ReadonlyMap<string, string>;
  scopes: Record<string, DataScope>;
  readOnly?: boolean;
  onTogglePermission: (key: string, checked: boolean) => void;
  onToggleBulk: (keys: string[], checked: boolean) => void;
  onScopeChange: (key: string, scope: DataScope) => void;
}

export const CatalogMatrixCard: React.FC<CatalogMatrixCardProps> = ({
  domain,
  items,
  directGranted,
  inheritedMap,
  scopes,
  readOnly = false,
  onTogglePermission,
  onToggleBulk,
  onScopeChange,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const groupedModules = useMemo(() => {
    const map = new Map<string, CatalogPermissionSpec[]>();
    for (const item of items) {
      const list = map.get(item.module) || [];
      list.push(item);
      map.set(item.module, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const domainKeys = useMemo(() => items.map((i) => i.key), [items]);
  const allDomainSelected = domainKeys.length > 0 && domainKeys.every((k) => directGranted.has(k) || inheritedMap.has(k));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs mb-4 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setCollapsed((c) => !c)}
          className="h-auto p-0 hover:bg-transparent flex items-center gap-2 text-left"
        >
          {collapsed ? <ChevronRight className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          <span className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white">
            {domain}
          </span>
          <Badge variant="outline" className="text-[10px] rounded-xs">
            {items.length} permissions
          </Badge>
        </Button>

        <Label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <Checkbox
            checked={allDomainSelected}
            disabled={readOnly}
            onCheckedChange={(checked) => onToggleBulk(domainKeys, checked === true)}
          />
          Select Domain
        </Label>
      </div>

      {!collapsed && (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {groupedModules.map(([moduleName, moduleItems]) => {
            const modKeys = moduleItems.map((m) => m.key);
            const allModChecked = modKeys.every((k) => directGranted.has(k) || inheritedMap.has(k));

            return (
              <div key={moduleName} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {moduleName}
                  </span>
                  <Label className="flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                    <Checkbox
                      checked={allModChecked}
                      disabled={readOnly}
                      onCheckedChange={(checked) => onToggleBulk(modKeys, checked === true)}
                    />
                    Select Module
                  </Label>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xs">
                  {moduleItems.map((spec) => {
                    const isDirect = directGranted.has(spec.key) || (spec.legacyKey ? directGranted.has(spec.legacyKey) : false);
                    const inheritedFrom = inheritedMap.get(spec.key) || (spec.legacyKey ? inheritedMap.get(spec.legacyKey) : undefined);
                    const checked = isDirect || Boolean(inheritedFrom);

                    return (
                      <div key={spec.key} className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 px-3 py-2 text-xs">
                        <Label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                          <Checkbox
                            className="mt-0.5"
                            checked={checked}
                            disabled={readOnly || (Boolean(inheritedFrom) && !isDirect)}
                            onCheckedChange={(c) => onTogglePermission(spec.key, c === true)}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                                {spec.key}
                              </span>
                              <Badge variant="outline" className={`text-[10px] rounded-xs px-1.5 py-0 ${SENSITIVITY_STYLES[spec.sensitivity]}`}>
                                {spec.sensitivity}
                              </Badge>
                              {inheritedFrom && (
                                <Badge variant="outline" className="text-[10px] rounded-xs px-1.5 py-0 border-sky-200 bg-sky-50 text-sky-700">
                                  Inherited: {inheritedFrom}
                                </Badge>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 truncate">{spec.description}</p>
                          </div>
                        </Label>

                        {spec.supportsScope && (
                          <Select
                            value={scopes[spec.key] || (spec.legacyKey ? scopes[spec.legacyKey] : undefined) || "TENANT"}
                            disabled={readOnly || !isDirect}
                            onValueChange={(v) => onScopeChange(spec.key, v as DataScope)}
                          >
                            <SelectTrigger className="h-7 w-44 text-[11px] rounded-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {DATA_SCOPE_OPTIONS.map((opt) => (
                                <SelectItem key={opt} value={opt} className="text-[11px]">
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
