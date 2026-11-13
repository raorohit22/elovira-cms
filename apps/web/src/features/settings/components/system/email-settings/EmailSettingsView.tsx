/**
 * @file EmailSettingsView.tsx
 * @description Email providers card grid view matching email-settings.html.
 * Shows provider cards with enable/disable toggles, settings modals, and test mail.
 *
 * @module features/settings/components/system/email-settings/EmailSettingsView
 */

import React, { useState } from "react";
import { Mail, Settings, Trash2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { EmailProviderModal } from "./EmailProviderModal";
import { TestMailModal } from "./TestMailModal";
import { INITIAL_EMAIL_PROVIDERS } from "../../../data/mock-settings-data";
import type { EmailProviderItem } from "../../../types/settings";

/** Maps provider icon key to the provider type for modal field selection */
const PROVIDER_TYPE_MAP: Record<string, "php-mailer" | "smtp" | "send-grid"> = {
  "php-mailer": "php-mailer",
  smtp: "smtp",
  "send-grid": "send-grid",
};

export const EmailSettingsView: React.FC = () => {
  const [providers, setProviders] = useState<EmailProviderItem[]>(INITIAL_EMAIL_PROVIDERS);

  // Modal state for provider settings
  const [configProvider, setConfigProvider] = useState<EmailProviderItem | null>(null);

  // Delete confirmation state
  const [deletingProvider, setDeletingProvider] = useState<EmailProviderItem | null>(null);

  // Test mail modal state
  const [isTestMailOpen, setIsTestMailOpen] = useState(false);

  /** Toggle provider enabled/disabled status */
  const handleToggle = (id: string, checked: boolean) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isEnabled: checked } : p))
    );
  };

  /** Confirm provider deletion */
  const handleConfirmDelete = () => {
    if (deletingProvider) {
      setProviders((prev) => prev.filter((p) => p.id !== deletingProvider.id));
      setDeletingProvider(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header action bar with Send Test Mail button */}
      <div className="flex items-center justify-end">
        <Button
          size="sm"
          onClick={() => setIsTestMailOpen(true)}
          className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          Send Test Mail
        </Button>
      </div>

      {/* Provider cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((provider) => (
          <Card key={provider.id} className="rounded-xs shadow-none border">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {/* Provider icon placeholder */}
                <div className="flex-shrink-0 w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">
                    {provider.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {provider.description}
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              {/* Action buttons: delete and settings */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  onClick={() => setDeletingProvider(provider)}
                  aria-label={`Delete ${provider.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  onClick={() => setConfigProvider(provider)}
                  aria-label={`Configure ${provider.name}`}
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                </Button>
              </div>
              {/* Enable/disable toggle */}
              <Switch
                checked={provider.isEnabled}
                onCheckedChange={(checked) => handleToggle(provider.id, checked)}
                aria-label={`Toggle ${provider.name}`}
              />
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Provider configuration modal */}
      <EmailProviderModal
        isOpen={Boolean(configProvider)}
        onClose={() => setConfigProvider(null)}
        providerName={configProvider?.name ?? ""}
        providerType={PROVIDER_TYPE_MAP[configProvider?.icon ?? ""] ?? "send-grid"}
      />

      {/* Test mail modal */}
      <TestMailModal
        isOpen={isTestMailOpen}
        onClose={() => setIsTestMailOpen(false)}
      />

      {/* Delete confirmation modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingProvider)}
        onClose={() => setDeletingProvider(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this email provider?"
      />
    </div>
  );
};
