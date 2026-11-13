/**
 * @file SmsGatewayConfigModal.tsx
 * @description Modal for configuring SMS gateway provider credentials.
 * Matches the add_nexmo modal in sms-gateways-settings.html.
 *
 * @module features/settings/components/system/sms-gateways/SmsGatewayConfigModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SmsGatewayConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  gatewayName: string;
}

export const SmsGatewayConfigModal: React.FC<SmsGatewayConfigModalProps> = ({
  isOpen,
  onClose,
  gatewayName,
}) => {
  const [apiKey, setApiKey] = useState("");
  const [apiSecretKey, setApiSecretKey] = useState("");
  const [senderId, setSenderId] = useState("");

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setApiKey("");
      setApiSecretKey("");
      setSenderId("");
    }
  }, [isOpen]);

  /** Handle form submission */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={gatewayName} className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            API Key <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            API Secret Key <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={apiSecretKey}
            onChange={(e) => setApiSecretKey(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sender ID <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            Submit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
