/**
 * @file SeoSetupSettingsView.tsx
 * @description SEO and Open Graph metadata persisted via `/settings/website.seo`.
 *
 * @module features/settings/components/website/seo/SeoSetupSettingsView
 */

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Label } from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_SEO_CONFIG } from "../../../constants/settings-defaults";
import type { SeoSetupConfig } from "../../../types/settings";

export const SeoSetupSettingsView: React.FC = () => {
  const { data: savedConfig, isLoading, isSaving, save } = useTenantSetting<SeoSetupConfig>(
    "website.seo",
    EMPTY_SEO_CONFIG,
  );
  const [config, setConfig] = useState<SeoSetupConfig>(EMPTY_SEO_CONFIG);

  useEffect(() => {
    if (savedConfig) setConfig({ ...EMPTY_SEO_CONFIG, ...savedConfig });
  }, [savedConfig]);

  const updateField = <K extends keyof SeoSetupConfig>(field: K, val: SeoSetupConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: val }));
  };

  const handleOgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") updateField("ogImage", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => setConfig({ ...EMPTY_SEO_CONFIG, ...savedConfig });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(config);
      toast.success("SEO configuration saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save SEO settings");
    }
  };

  if (isLoading && !config.metaTitle && !savedConfig.metaTitle) {
    return <p className="text-xs text-slate-500 py-4">Loading SEO metadata settings...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Standard Meta Tags
        </h6>
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">Meta Title</Label>
            <div className="lg:col-span-9">
              <Input type="text" value={config.metaTitle} onChange={(e) => updateField("metaTitle", e.target.value)} className="h-9 text-xs rounded-xs" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2">Meta Description</Label>
            <div className="lg:col-span-9">
              <textarea
                value={config.metaDescription}
                onChange={(e) => updateField("metaDescription", e.target.value)}
                rows={3}
                className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">Keywords</Label>
            <div className="lg:col-span-9">
              <Input type="text" value={config.keywords} onChange={(e) => updateField("keywords", e.target.value)} className="h-9 text-xs rounded-xs" placeholder="Separate with commas" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Open Graph &amp; Social Share (OG Meta)
        </h6>
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">OG Title</Label>
            <div className="lg:col-span-9">
              <Input type="text" value={config.ogTitle} onChange={(e) => updateField("ogTitle", e.target.value)} className="h-9 text-xs rounded-xs" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2">OG Description</Label>
            <div className="lg:col-span-9">
              <textarea
                value={config.ogDescription}
                onChange={(e) => updateField("ogDescription", e.target.value)}
                rows={3}
                className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
            <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">OG Image</Label>
            <div className="lg:col-span-9 flex items-center gap-3">
              {config.ogImage && (
                <img src={config.ogImage} alt="OG preview" className="h-9 w-auto rounded-xs border border-slate-200" />
              )}
              <Input
                type="file"
                accept="image/*"
                onChange={handleOgImageUpload}
                className="h-9 text-xs rounded-xs file:mr-3 file:py-1 file:px-2 file:rounded-xs file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="text-xs h-8 px-4 rounded-sm">
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
