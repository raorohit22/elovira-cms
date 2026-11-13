/**
 * @file IntegrationConfigModal.tsx
 * @description Modal dialog for configuring third-party app integration credentials matching integrations-settings.html.
 *
 * @module features/settings/components/account/integrations/IntegrationConfigModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { IntegrationItem } from "../../../types/settings";

interface IntegrationConfigModalProps {
  isOpen: boolean;
  integration: IntegrationItem | null;
  onClose: () => void;
  onSave: (updated: IntegrationItem) => void;
}

export const IntegrationConfigModal: React.FC<IntegrationConfigModalProps> = ({
  isOpen,
  integration,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<IntegrationItem | null>(integration);

  useEffect(() => {
    setFormData(integration);
  }, [integration]);

  if (!formData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Configure ${formData.name}`}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Connected Account */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Connected Account / Email
          </Label>
          <Input
            type="text"
            value={formData.connectedAccount || ""}
            onChange={(e) =>
              setFormData({ ...formData, connectedAccount: e.target.value })
            }
            placeholder="e.g. admin@preclinic.com"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        {/* Client ID / App ID */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Client ID / App Key
          </Label>
          <Input
            type="text"
            value={formData.clientId || ""}
            onChange={(e) =>
              setFormData({ ...formData, clientId: e.target.value })
            }
            placeholder="preclinic-app-client-id-xxxx"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        {/* API Secret / Token */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            API Token / Secret Key
          </Label>
          <Input
            type="password"
            value={formData.apiKey || ""}
            onChange={(e) =>
              setFormData({ ...formData, apiKey: e.target.value })
            }
            placeholder="••••••••••••••••••••"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        {/* Webhook URL */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Webhook Callback URL
          </Label>
          <Input
            type="url"
            value={formData.webhookUrl || ""}
            onChange={(e) =>
              setFormData({ ...formData, webhookUrl: e.target.value })
            }
            placeholder="https://preclinic.com/api/v1/integrations/callback"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary text-white">
            Save Configuration
          </Button>
        </div>
      </form>
    </Modal>
  );
};
