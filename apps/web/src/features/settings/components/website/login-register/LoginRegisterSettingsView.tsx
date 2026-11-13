/**
 * @file LoginRegisterSettingsView.tsx
 * @description Social OAuth authentication and Single Sign-On (SSO) providers card view matching login-and-register-settings.html.
 *
 * @module features/settings/components/website/login-register/LoginRegisterSettingsView
 */

import React, { useState } from "react";
import { Settings, Trash2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { SocialProviderModal } from "./SocialProviderModal";
import { INITIAL_SOCIAL_AUTH_PROVIDERS } from "../../../data/mock-settings-data";
import type { SocialAuthProviderItem } from "../../../types/settings";

export const LoginRegisterSettingsView: React.FC = () => {
  const [providers, setProviders] = useState<SocialAuthProviderItem[]>(INITIAL_SOCIAL_AUTH_PROVIDERS);
  const [configProvider, setConfigProvider] = useState<SocialAuthProviderItem | null>(null);
  const [deletingProvider, setDeletingProvider] = useState<SocialAuthProviderItem | null>(null);

  /** Toggle enabled status */
  const handleToggle = (id: string, isEnabled: boolean) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isEnabled } : p))
    );
  };

  /** Save modal credentials */
  const handleSaveCredentials = (
    data: { clientId: string; clientSecret: string; callbackUrl: string },
    id: string
  ) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
  };

  /** Confirm deletion */
  const handleConfirmDelete = () => {
    if (deletingProvider) {
      setProviders((prev) => prev.filter((p) => p.id !== deletingProvider.id));
      setDeletingProvider(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((provider) => (
          <Card key={provider.id} className="rounded-xs shadow-none border">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-primary" />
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

              <Switch
                checked={provider.isEnabled}
                onCheckedChange={(checked) => handleToggle(provider.id, checked)}
                aria-label={`Toggle ${provider.name}`}
              />
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Config Modal */}
      <SocialProviderModal
        isOpen={Boolean(configProvider)}
        onClose={() => setConfigProvider(null)}
        provider={configProvider}
        onSave={handleSaveCredentials}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingProvider)}
        onClose={() => setDeletingProvider(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to remove this login provider?"
      />
    </div>
  );
};
