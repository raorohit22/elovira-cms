/**
 * @file IntegrationsView.tsx
 * @description Connected third-party cloud apps and API integrations matching integrations-settings.html.
 *
 * Supports:
 * - Card grid display of connected services (Gmail, Google Calendar)
 * - Service enablement switches
 * - Settings configuration modal for credentials and webhooks
 * - Disconnect / deletion confirmation safeguards
 *
 * @module features/settings/components/account/integrations/IntegrationsView
 */

import React, { useState } from "react";
import { Settings, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { IntegrationConfigModal } from "./IntegrationConfigModal";
import { INITIAL_INTEGRATIONS } from "../../../data/mock-settings-data";
import type { IntegrationItem } from "../../../types/settings";

import mailIcon from "@/assets/img/icons/mail-icon.svg";
import calenderIcon from "@/assets/img/icons/calender-icon.svg";

export const IntegrationsView: React.FC = () => {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [editingIntegration, setEditingIntegration] = useState<IntegrationItem | null>(null);
  const [deletingIntegration, setDeletingIntegration] = useState<IntegrationItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  /** Toggle integration enablement */
  const toggleIntegration = (id: string, isEnabled: boolean) => {
    setIntegrations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isEnabled } : item))
    );
    const item = integrations.find((i) => i.id === id);
    showNotification(`${item?.name || "Integration"} ${isEnabled ? "enabled" : "disabled"}`);
  };

  /** Save modal configuration */
  const handleSaveConfig = (updated: IntegrationItem) => {
    setIntegrations((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    showNotification(`${updated.name} settings updated successfully`);
  };

  /** Confirm deletion / disconnection */
  const handleConfirmDelete = () => {
    if (deletingIntegration) {
      setIntegrations((prev) =>
        prev.filter((item) => item.id !== deletingIntegration.id)
      );
      showNotification(`${deletingIntegration.name} disconnected`);
      setDeletingIntegration(null);
    }
  };

  /** Resolve icon asset by identifier */
  const getIconAsset = (icon: string) => {
    if (icon === "mail-icon") return mailIcon;
    if (icon === "calender-icon") return calenderIcon;
    return mailIcon;
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedback && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs"
          >
            {/* Card Body */}
            <div className="p-4 flex items-start gap-3">
              <span className="w-12 h-12 rounded-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center p-2.5 shrink-0">
                <img
                  src={getIconAsset(item.icon)}
                  alt={item.name}
                  className="w-full h-full object-contain"
                />
              </span>
              <div>
                <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  {item.name}
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
                {item.connectedAccount && (
                  <span className="inline-block mt-2 text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-xs">
                    {item.connectedAccount}
                  </span>
                )}
              </div>
            </div>

            {/* Card Footer */}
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
        ))}
      </div>

      {/* Integration Configuration Modal */}
      <IntegrationConfigModal
        isOpen={!!editingIntegration}
        integration={editingIntegration}
        onClose={() => setEditingIntegration(null)}
        onSave={handleSaveConfig}
      />

      {/* Disconnect Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingIntegration}
        onClose={() => setDeletingIntegration(null)}
        onConfirm={handleConfirmDelete}
        title={`Disconnect ${deletingIntegration?.name || "Integration"}`}
        description={`Are you sure you want to disconnect ${deletingIntegration?.name}? All automated syncs will be paused.`}
      />
    </div>
  );
};
