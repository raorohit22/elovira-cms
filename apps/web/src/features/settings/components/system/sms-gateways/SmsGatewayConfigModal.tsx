/**
 * @file SmsGatewayConfigModal.tsx
 * @description Modal for saving encrypted SMS / WhatsApp gateway credentials to PostgreSQL.
 * @module features/settings/components/system/sms-gateways/SmsGatewayConfigModal
 */

import React, { useState } from "react";
import {
  Button,
  Input,
  Label,
  Modal,
  toast,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";

interface SmsGatewayConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  gatewayName: string;
  channelKey: string;
  onSaved?: () => void;
}

export const SmsGatewayConfigModal: React.FC<SmsGatewayConfigModalProps> = ({
  isOpen,
  onClose,
  gatewayName,
  channelKey,
  onSaved,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={gatewayName} className="max-w-md">
    {isOpen ? (
      <SmsGatewayConfigForm
        key={channelKey}
        onClose={onClose}
        gatewayName={gatewayName}
        channelKey={channelKey}
        onSaved={onSaved}
      />
    ) : null}
  </Modal>
);

const SmsGatewayConfigForm: React.FC<Omit<SmsGatewayConfigModalProps, "isOpen">> = ({
  onClose,
  gatewayName,
  channelKey,
  onSaved,
}) => {
  const [accountSid, setAccountSid] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [fromNumber, setFromNumber] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookUrl.trim() && (!accountSid.trim() || !authToken.trim() || !fromNumber.trim())) {
      toast.error("Provide Twilio Account SID, Auth Token & Sender Number (or a Webhook URL)");
      return;
    }
    setSaving(true);
    try {
      await apiClient.put(`/notifications/omnichannel/gateways/${channelKey}`, {
        accountSid: accountSid.trim() || undefined,
        authToken: authToken.trim() || undefined,
        fromNumber: fromNumber.trim() || undefined,
        webhookUrl: webhookUrl.trim() || undefined,
        isEnabled: true,
      });
      toast.success(`${gatewayName} credentials encrypted and saved`);
      onSaved?.();
      onClose();
    } catch {
      toast.error("Failed to save SMS gateway credentials");
    } finally {
      setSaving(false);
    }
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Twilio Account SID / API Key</Label>
          <Input value={accountSid} onChange={(e) => setAccountSid(e.target.value)} className="h-9 text-xs font-mono" placeholder="ACxxxxxxxxxxxxxxxx" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Auth Token / Secret</Label>
          <Input type="password" value={authToken} onChange={(e) => setAuthToken(e.target.value)} className="h-9 text-xs font-mono" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Sender Number / WhatsApp From</Label>
          <Input value={fromNumber} onChange={(e) => setFromNumber(e.target.value)} className="h-9 text-xs font-mono" placeholder="+15550001234" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Or Custom Webhook Endpoint (Optional)</Label>
          <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="h-9 text-xs font-mono" placeholder="https://gateway.example.com/sms" />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8 px-4">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saving} className="text-xs h-8 px-4 bg-primary text-white">
            {saving ? "Encrypting..." : "Save Credentials"}
          </Button>
        </div>
      </form>
  );
};
