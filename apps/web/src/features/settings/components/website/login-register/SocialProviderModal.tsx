/**
 * @file SocialProviderModal.tsx
 * @description Modal for configuring OAuth / Social login provider credentials matching login-and-register-settings.html.
 *
 * @module features/settings/components/website/login-register/SocialProviderModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Label,
} from "@elovira/ui";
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
  if (!provider) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${provider.name} Configuration`}
      className="max-w-md"
    >
      {isOpen ? (
        <SocialProviderForm
          key={provider.id}
          onClose={onClose}
          provider={provider}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};

interface SocialProviderFormProps {
  onClose: () => void;
  provider: SocialAuthProviderItem;
  onSave: SocialProviderModalProps["onSave"];
}

const SocialProviderForm: React.FC<SocialProviderFormProps> = ({
  onClose,
  provider,
  onSave,
}) => {
  const [clientId, setClientId] = useState(provider.clientId ?? "");
  const [clientSecret, setClientSecret] = useState(provider.clientSecret ?? "");
  const [callbackUrl, setCallbackUrl] = useState(provider.callbackUrl ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ clientId, clientSecret, callbackUrl }, provider.id);
    onClose();
  };

  return (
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
  );
};
