/**
 * @file LoginRegisterSettingsView.tsx
 * @description Social OAuth and SSO provider settings persisted via `/settings/website.social_auth`.
 *
 * @module features/settings/components/website/login-register/LoginRegisterSettingsView
 */

import React, { useState } from "react";
import { Settings, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, CardContent, CardFooter, Switch } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { SocialAuthProviderItem } from "../../../types/settings";
import { SocialProviderModal } from "./SocialProviderModal";

export const LoginRegisterSettingsView: React.FC = () => {
  const { data: providers, isLoading, save } = useTenantSetting<SocialAuthProviderItem[]>(
    "website.social_auth",
    [],
  );
  const [configProvider, setConfigProvider] = useState<SocialAuthProviderItem | null>(null);
  const [deletingProvider, setDeletingProvider] = useState<SocialAuthProviderItem | null>(null);

  const persist = async (next: SocialAuthProviderItem[], msg: string) => {
    try {
      await save(next);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update authentication provider");
    }
  };

  const handleToggle = (id: string, isEnabled: boolean) => {
    const next = providers.map((p) => (p.id === id ? { ...p, isEnabled } : p));
    void persist(next, `Provider ${isEnabled ? "enabled" : "disabled"}`);
  };

  const handleSaveCredentials = (
    data: { clientId: string; clientSecret: string; callbackUrl: string },
    id: string,
  ) => {
    const next = providers.map((p) => (p.id === id ? { ...p, ...data } : p));
    void persist(next, "Identity provider credentials updated");
  };

  const handleConfirmDelete = () => {
    if (!deletingProvider) return;
    const next = providers.filter((p) => p.id !== deletingProvider.id);
    setDeletingProvider(null);
    void persist(next, "Authentication provider removed");
  };

  if (isLoading && providers.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading identity providers...</p>;
  }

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

      <SocialProviderModal
        isOpen={Boolean(configProvider)}
        onClose={() => setConfigProvider(null)}
        provider={configProvider}
        onSave={handleSaveCredentials}
      />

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
