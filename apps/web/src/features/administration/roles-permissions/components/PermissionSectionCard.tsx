/**
 * @file PermissionSectionCard.tsx
 * @description Interactive Card component displaying a functional section permissions matrix matching permissions.html.
 *
 * Implements:
 * - Section header with title and section-level "Allow All" batch toggle
 * - Matrix table: Module Name, CREATE, EDIT, DELETE, VIEW, and row-level ALLOW ALL
 * - Bidirectional state synchronization between individual action checkboxes and batch toggles
 * - Standardized design tokens: rounded-xs card, shadow-xs, border-slate-200
 *
 * @module features/administration/roles-permissions/components/PermissionSectionCard
 */

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type {
  PermissionSectionGroup,
  ModulePermissionItem,
  PermissionAction,
} from "../types/permission";

export interface PermissionSectionCardProps {
  section: PermissionSectionGroup;
  onToggleAction: (
    sectionId: string,
    moduleId: string,
    action: PermissionAction,
    value: boolean
  ) => void;
  onToggleRowAllowAll: (
    sectionId: string,
    moduleId: string,
    value: boolean
  ) => void;
  onToggleSectionAllowAll: (sectionId: string, value: boolean) => void;
}

export const PermissionSectionCard: React.FC<PermissionSectionCardProps> = ({
  section,
  onToggleAction,
  onToggleRowAllowAll,
  onToggleSectionAllowAll,
}) => {
  // Check if all permissions across all modules in this section are enabled
  const isSectionAllAllowed =
    section.modules.length > 0 &&
    section.modules.every(
      (m) => m.create && m.edit && m.delete && m.view
    );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs mb-4 overflow-hidden">
      {/* Section Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/70 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-sm font-bold text-slate-900 dark:text-white mb-0">
          {section.title}
        </h6>
        <div className="flex items-center gap-2">
          <Checkbox
            id={`section-${section.id}-allow-all`}
            checked={isSectionAllAllowed}
            onCheckedChange={(checked) =>
              onToggleSectionAllowAll(section.id, checked === true)
            }
          />
          <label
            htmlFor={`section-${section.id}-allow-all`}
            className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none"
          >
            Allow All
          </label>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30">
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 min-w-[180px]">
                Module
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center w-28">
                Create
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center w-28">
                Edit
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center w-28">
                Delete
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center w-28">
                View
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center w-32">
                Allow All
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {section.modules.map((item: ModulePermissionItem) => {
              const isRowAllAllowed =
                item.create && item.edit && item.delete && item.view;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Module Name */}
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                    {item.module}
                  </td>

                  {/* Create */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={item.create}
                        onCheckedChange={(checked) =>
                          onToggleAction(
                            section.id,
                            item.id,
                            "create",
                            checked === true
                          )
                        }
                      />
                    </div>
                  </td>

                  {/* Edit */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={item.edit}
                        onCheckedChange={(checked) =>
                          onToggleAction(
                            section.id,
                            item.id,
                            "edit",
                            checked === true
                          )
                        }
                      />
                    </div>
                  </td>

                  {/* Delete */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={item.delete}
                        onCheckedChange={(checked) =>
                          onToggleAction(
                            section.id,
                            item.id,
                            "delete",
                            checked === true
                          )
                        }
                      />
                    </div>
                  </td>

                  {/* View */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={item.view}
                        onCheckedChange={(checked) =>
                          onToggleAction(
                            section.id,
                            item.id,
                            "view",
                            checked === true
                          )
                        }
                      />
                    </div>
                  </td>

                  {/* Row Allow All */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={isRowAllAllowed}
                        onCheckedChange={(checked) =>
                          onToggleRowAllowAll(
                            section.id,
                            item.id,
                            checked === true
                          )
                        }
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
