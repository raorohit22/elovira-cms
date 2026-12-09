/**
 * @file IntegrationsView.tsx
 * @description Third-party app integration connections persisted via `/settings/account.integrations`.
 *
 * @module features/settings/components/account/integrations/IntegrationsView
 */

import React, { useState } from "react";
import { Plug, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Switch } from "@elovira/ui";
import mailIconSvg from "@/assets/img/icons/mail-icon.svg";
import calenderIconSvg from "@/assets/img/icons/calender-icon.svg";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { IntegrationItem } from "../../../types/settings";
import { IntegrationConfigModal } from "./IntegrationConfigModal";

const ICON_ASSETS: Record<string, string> = {
  "mail-icon": mailIconSvg,
  "calender-icon": calenderIconSvg,
};

export const IntegrationsView: React.FC = () => {
  const { data: integrations, isLoading, save } = useTenantSetting<IntegrationItem[]>(
    "account.integrations",
    [],
  );

  const [editingIntegration, setEditingIntegration] = useState<IntegrationItem | null>(null);
  const [deletingIntegration, setDeletingIntegration] = useState<IntegrationItem | null>(null);

  const persistList = async (next: IntegrationItem[], msg: string) => {
    try {
      await save(next);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to persist integration changes");
    }
  };

  const toggleIntegration = (id: string, isEnabled: boolean) => {
    const next = integrations.map((item) => (item.id === id ? { ...item, isEnabled } : item));
    void persistList(next, `Integration ${isEnabled ? "enabled" : "disabled"}`);
  };

  const handleSaveConfig = (updated: IntegrationItem) => {
    const next = integrations.map((item) => (item.id === updated.id ? updated : item));
    void persistList(next, `${updated.name} credentials saved`);
  };

  const handleConfirmDelete = () => {
    if (!deletingIntegration) return;
    const next = integrations.filter((item) => item.id !== deletingIntegration.id);
    const removedName = deletingIntegration.name;
    setDeletingIntegration(null);
    void persistList(next, `Disconnected ${removedName}`);
  };

  if (isLoading && integrations.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading connected clinical integrations...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => {
          const iconSrc = ICON_ASSETS[item.icon];
          return (
            <div
              key={item.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div className="p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xs bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0">
                  {iconSrc ? (
                    <img src={iconSrc} alt={item.name} className="w-6 h-6 object-contain" />
                  ) : (
                    <Plug className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
                    {item.name}
                  </h6>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                  {item.connectedAccount && (
                    <span className="inline-block mt-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-xs">
                      {item.connectedAccount}
                    </span>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setDeletingIntegration(item)}
                    className="h-7 w-7 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600"
                    title={`Disconnect ${item.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setEditingIntegration(item)}
                    className="h-7 w-7 rounded-sm shadow-xs border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    title={`Configure ${item.name}`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <Switch
                  checked={item.isEnabled}
                  onCheckedChange={(checked) => toggleIntegration(item.id, checked)}
                  aria-label={`Toggle ${item.name}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <IntegrationConfigModal
        isOpen={Boolean(editingIntegration)}
        integration={editingIntegration}
        onClose={() => setEditingIntegration(null)}
        onSave={handleSaveConfig}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingIntegration)}
        onClose={() => setDeletingIntegration(null)}
        onConfirm={handleConfirmDelete}
        title={`Disconnect ${deletingIntegration?.name || "Integration"}`}
        description={`Are you sure you want to disconnect ${deletingIntegration?.name}? All automated syncs will be paused.`}
      />
    </div>
  );
};
