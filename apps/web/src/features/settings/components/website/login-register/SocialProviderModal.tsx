/**
 * @file SocialProviderModal.tsx
 * @description Modal for configuring OAuth / Social login provider credentials matching login-and-register-settings.html.
 *
 * @module features/settings/components/website/login-register/SocialProviderModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SocialAuthProviderItem } from "../../../types/settings";

interface SocialProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: SocialAuthProviderItem | null;
  onSave: (
    data: {
      clientId: string;
      clientSecret: string;
      callbackUrl: string;
    },
    id: string
  ) => void;
}

export const SocialProviderModal: React.FC<SocialProviderModalProps> = ({
  isOpen,
  onClose,
  provider,
  onSave,
}) => {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");

  useEffect(() => {
    if (isOpen && provider) {
      setClientId(provider.clientId ?? "");
      setClientSecret(provider.clientSecret ?? "");
      setCallbackUrl(provider.callbackUrl ?? "");
    }
  }, [isOpen, provider]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (provider) {
      onSave({ clientId, clientSecret, callbackUrl }, provider.id);
    }
    onClose();
  };

  if (!provider) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${provider.name} Configuration`}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Client ID / App ID */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Client ID <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="h-9 text-xs rounded-xs font-mono"
            autoFocus
          />
        </div>

        {/* Client Secret */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Client Secret <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="password"
            value={clientSecret}
            onChange={(e) => setClientSecret(e.target.value)}
            className="h-9 text-xs rounded-xs font-mono"
          />
        </div>

        {/* Callback URL */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Authorized Callback / Redirect URL <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={callbackUrl}
            onChange={(e) => setCallbackUrl(e.target.value)}
            className="h-9 text-xs rounded-xs font-mono"
          />
        </div>

        {/* Action Buttons */}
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
            Save Credentials
          </Button>
        </div>
      </form>
    </Modal>
  );
};
