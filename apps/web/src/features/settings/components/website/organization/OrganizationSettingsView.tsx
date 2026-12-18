/**
 * @file OrganizationSettingsView.tsx
 * @description White-label organization identity, custom theme palette, logos, and live CSS variables wired to `/branding`.
 *
 * @module features/settings/components/website/organization/OrganizationSettingsView
 */

import React, { useMemo, useState } from "react";
import { Palette, RotateCcw, Save } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Input, Label, Textarea } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { apiClient } from "@/lib/api-client";
import { useEnterpriseContext } from "@/store/enterprise-context";

interface BrandingResponse {
  tenantId: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    borderRadius: string;
    fontFamily: string;
  };
  assets: {
    appTitle: string;
    logoUrl?: string;
    logoDarkUrl?: string;
    faviconUrl?: string;
    supportUrl?: string;
    copyrightNotice?: string;
  };
  customCss?: string;
}

export const OrganizationSettingsView: React.FC = () => {
  const queryClient = useQueryClient();
  const { refreshBranding } = useEnterpriseContext();

  const { data } = useQuery<BrandingResponse>({
    queryKey: ["tenant-branding"],
    queryFn: () => apiClient.get<BrandingResponse>("/branding"),
  });

  const baseBranding = useMemo(
    () => ({
      appTitle: data?.assets?.appTitle || "Elovira Clinic Management",
      copyrightNotice: data
        ? data.assets?.copyrightNotice || ""
        : "© 2026 Elovira Healthcare. All rights reserved.",
      supportUrl: data ? data.assets?.supportUrl || "" : "https://support.elovira.dev",
      logoUrl: data?.assets?.logoUrl || "",
      logoDarkUrl: data?.assets?.logoDarkUrl || "",
      primaryColor: data?.theme?.primaryColor || "#2563eb",
      secondaryColor: data?.theme?.secondaryColor || "#475569",
      accentColor: data?.theme?.accentColor || "#f59e0b",
      customCss: data?.customCss || "",
    }),
    [data],
  );
  const [form, setForm] = useServerDraft(baseBranding, data);
  const {
    appTitle,
    copyrightNotice,
    supportUrl,
    logoUrl,
    logoDarkUrl,
    primaryColor,
    secondaryColor,
    accentColor,
    customCss,
  } = form;
  const [feedback, setFeedback] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiClient.put("/branding/theme", {
        primaryColor,
        secondaryColor,
        accentColor,
        customCss,
      });
      return apiClient.put("/branding/assets", {
        appTitle: appTitle.trim() || "Elovira CMS",
        copyrightNotice: copyrightNotice.trim() || undefined,
        supportUrl: supportUrl.trim() || undefined,
        logoUrl: logoUrl.trim() || undefined,
        logoDarkUrl: logoDarkUrl.trim() || undefined,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tenant-branding"] });
      await refreshBranding();
      setFeedback("White-label branding & theme tokens persisted to PostgreSQL.");
    },
    onError: (err) => {
      setFeedback(err instanceof Error ? err.message : "Failed to save branding configuration.");
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => apiClient.post("/branding/reset", {}),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tenant-branding"] });
      await refreshBranding();
      setFeedback("Branding reset to platform defaults.");
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setFeedback(null);
        saveMutation.mutate();
      }}
      className="space-y-6"
    >
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
          <Palette className="h-4 w-4 text-primary" />
          Organization White-Label Identity
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Application Brand Title</Label>
            <Input
              value={appTitle}
              onChange={(e) => setForm((p) => ({ ...p, appTitle: e.target.value }))}
              placeholder="Elovira Clinic Management"
              className="h-9 text-xs rounded-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Footer Copyright Notice</Label>
            <Input
              value={copyrightNotice}
              onChange={(e) => setForm((p) => ({ ...p, copyrightNotice: e.target.value }))}
              className="h-9 text-xs rounded-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Light Logo URL (optional)</Label>
            <Input
              value={logoUrl}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              placeholder="https://cdn.clinic.org/logo.svg"
              className="h-9 text-xs rounded-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Dark Logo URL (optional)</Label>
            <Input
              value={logoDarkUrl}
              onChange={(e) => setForm((p) => ({ ...p, logoDarkUrl: e.target.value }))}
              placeholder="https://cdn.clinic.org/logo-dark.svg"
              className="h-9 text-xs rounded-xs"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold">Support Helpdesk URL (optional)</Label>
            <Input
              value={supportUrl}
              onChange={(e) => setForm((p) => ({ ...p, supportUrl: e.target.value }))}
              placeholder="https://support.elovira.dev"
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Theme Color Tokens
        </h6>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Primary Color</Label>
            <div className="flex items-center gap-2">
              <input type="color" value={primaryColor} onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))} className="h-9 w-12 rounded-xs border p-0.5 cursor-pointer" />
              <Input value={primaryColor} onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))} className="h-9 text-xs rounded-xs font-mono" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Secondary Color</Label>
            <div className="flex items-center gap-2">
              <input type="color" value={secondaryColor} onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))} className="h-9 w-12 rounded-xs border p-0.5 cursor-pointer" />
              <Input value={secondaryColor} onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))} className="h-9 text-xs rounded-xs font-mono" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Accent Color</Label>
            <div className="flex items-center gap-2">
              <input type="color" value={accentColor} onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))} className="h-9 w-12 rounded-xs border p-0.5 cursor-pointer" />
              <Input value={accentColor} onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))} className="h-9 text-xs rounded-xs font-mono" />
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Custom CSS Overrides (Optional)</Label>
          <Textarea
            value={customCss}
            onChange={(e) => setForm((p) => ({ ...p, customCss: e.target.value }))}
            rows={3}
            placeholder=":root { --border-radius: 0.25rem; }"
            className="rounded-xs text-xs font-mono"
          />
        </div>
      </div>

      {feedback && (
        <div className="rounded-xs border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary">
          {feedback}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => resetMutation.mutate()} disabled={resetMutation.isPending}>
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Reset Defaults
        </Button>
        <Button type="submit" size="sm" disabled={saveMutation.isPending} className="bg-primary text-white">
          <Save className="h-3.5 w-3.5 mr-1.5" />
          {saveMutation.isPending ? "Saving..." : "Save Branding"}
        </Button>
      </div>
    </form>
  );
};
