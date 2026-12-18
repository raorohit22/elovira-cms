/**
 * @file EmailProviderModal.tsx
 * @description Modal saving encrypted SMTP / SendGrid credentials via `/notifications/omnichannel/gateways/:channel`.
 * @module features/settings/components/system/email-settings/EmailProviderModal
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

interface EmailProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  providerName: string;
  providerType: "smtp" | "send-grid";
  onSaved?: () => void;
}

export const EmailProviderModal: React.FC<EmailProviderModalProps> = ({
  isOpen,
  onClose,
  providerName,
  providerType,
  onSaved,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={providerName} className="max-w-md">
    {isOpen ? (
      <EmailProviderForm
        key={providerType}
        onClose={onClose}
        providerName={providerName}
        providerType={providerType}
        onSaved={onSaved}
      />
    ) : null}
  </Modal>
);

const EmailProviderForm: React.FC<Omit<EmailProviderModalProps, "isOpen">> = ({
  onClose,
  providerName,
  providerType,
  onSaved,
}) => {
  const [fromEmail, setFromEmail] = useState("");
  const [fromName, setFromName] = useState("Elovira Clinical");
  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState("1025");
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [sendgridApiKey, setSendgridApiKey] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromEmail.trim()) {
      toast.error("From Email is required");
      return;
    }
    setSaving(true);
    try {
      await apiClient.put(`/notifications/omnichannel/gateways/${providerType}`, {
        provider: providerType,
        fromEmail: fromEmail.trim(),
        fromName: fromName.trim(),
        host: providerType === "smtp" ? host.trim() : undefined,
        port: providerType === "smtp" ? Number(port) || 587 : undefined,
        user: user.trim() || undefined,
        password: password || undefined,
        sendgridApiKey: providerType === "send-grid" ? sendgridApiKey : undefined,
        isEnabled: true,
      });
      toast.success(`${providerName} configuration encrypted and persisted`);
      onSaved?.();
      onClose();
    } catch {
      toast.error("Failed to save email configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <Label className="text-xs font-semibold">From Email Address *</Label>
          <Input value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="no-reply@clinic.dev" className="h-9 text-xs" autoFocus />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold">Sender Name</Label>
          <Input value={fromName} onChange={(e) => setFromName(e.target.value)} className="h-9 text-xs" />
        </div>
        {providerType === "smtp" ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <Label className="text-xs font-semibold">SMTP Host</Label>
                <Input value={host} onChange={(e) => setHost(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Port</Label>
                <Input value={port} onChange={(e) => setPort(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">SMTP Username (Optional)</Label>
              <Input value={user} onChange={(e) => setUser(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">SMTP Password (Optional)</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-9 text-xs" />
            </div>
          </>
        ) : (
          <div className="space-y-1">
            <Label className="text-xs font-semibold">SendGrid API Key *</Label>
            <Input type="password" value={sendgridApiKey} onChange={(e) => setSendgridApiKey(e.target.value)} className="h-9 text-xs font-mono" />
          </div>
        )}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8 px-4">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saving} className="text-xs h-8 px-4 bg-primary text-white">
            {saving ? "Encrypting..." : "Save Transport"}
          </Button>
        </div>
      </form>
  );
};
