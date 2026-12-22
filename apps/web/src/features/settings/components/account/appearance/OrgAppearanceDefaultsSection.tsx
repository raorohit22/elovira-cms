/**
 * @fileoverview Organization-Wide Appearance Defaults & Branding Policy Section (IAM Permission Gated)
 * @module features/settings/components/account/appearance/OrgAppearanceDefaultsSection
 */

import React, { useMemo } from 'react';
import { Building2, Lock, RotateCcw, Save } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useServerDraft } from '@/hooks/useServerDraft';
import { apiClient } from '@/lib/api-client';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { DENSITY_OPTIONS, LAYOUT_OPTIONS, RADIUS_OPTIONS, THEME_MODE_OPTIONS } from '../../../constants/appearance-presets';

interface BrandingThemePayload {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  defaultThemeMode: 'light' | 'dark' | 'system';
  defaultLayoutMode: 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';
  defaultDensity: 'comfortable' | 'compact' | 'ultra-compact';
  defaultBorderRadius: 'sharp' | 'default' | 'rounded';
  enforceOrgPalette: boolean;
}

interface BrandingServerResponse {
  theme: Partial<BrandingThemePayload>;
}

export const OrgAppearanceDefaultsSection: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission('branding:write');
  const queryClient = useQueryClient();
  const { branding, refreshBranding } = useEnterpriseContext();

  const { data } = useQuery<BrandingServerResponse>({
    queryKey: ['tenant-branding'],
    queryFn: () => apiClient.get<BrandingServerResponse>('/branding'),
  });

  const baseForm = useMemo<BrandingThemePayload>(
    () => ({
      primaryColor: data?.theme?.primaryColor || branding.primaryColor || '#2563eb',
      secondaryColor: data?.theme?.secondaryColor || branding.secondaryColor || '#475569',
      accentColor: data?.theme?.accentColor || branding.accentColor || '#f59e0b',
      defaultThemeMode: data?.theme?.defaultThemeMode || 'light',
      defaultLayoutMode: data?.theme?.defaultLayoutMode || 'default',
      defaultDensity: data?.theme?.defaultDensity || 'compact',
      defaultBorderRadius: data?.theme?.defaultBorderRadius || 'default',
      enforceOrgPalette: Boolean(data?.theme?.enforceOrgPalette),
    }),
    [data, branding],
  );

  const [form, setForm] = useServerDraft(baseForm, data);

  const saveMutation = useMutation({
    mutationFn: () => apiClient.put('/branding/theme', form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tenant-branding'] });
      await refreshBranding();
      toast.success('Organization appearance defaults saved');
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to save organization defaults');
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => apiClient.post('/branding/reset', {}),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tenant-branding'] });
      await refreshBranding();
      toast.success('Organization theme reset to platform defaults');
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to reset organization theme');
    },
  });

  return (
    <Card className="rounded-xs shadow-none border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          Organization Branding & Default Workspace Theme
        </CardTitle>
        <CardDescription className="text-xs">
          Define default theme, layout, density, and brand colors for new clinic staff logins across this organization.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!canWrite ? (
          <Alert className="mb-4 rounded-xs">
            <Lock className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Read-only view. Modifying organization branding defaults requires the `branding:write` permission.
            </AlertDescription>
          </Alert>
        ) : null}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canWrite) saveMutation.mutate();
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Primary Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Organization primary color picker"
                  disabled={!canWrite}
                  value={form.primaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  className="h-9 w-12 rounded-xs border border-border p-0.5 cursor-pointer disabled:opacity-60"
                />
                <Input
                  value={form.primaryColor}
                  disabled={!canWrite}
                  onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  className="h-9 text-xs rounded-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Organization secondary color picker"
                  disabled={!canWrite}
                  value={form.secondaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))}
                  className="h-9 w-12 rounded-xs border border-border p-0.5 cursor-pointer disabled:opacity-60"
                />
                <Input
                  value={form.secondaryColor}
                  disabled={!canWrite}
                  onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))}
                  className="h-9 text-xs rounded-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Accent Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Organization accent color picker"
                  disabled={!canWrite}
                  value={form.accentColor}
                  onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))}
                  className="h-9 w-12 rounded-xs border border-border p-0.5 cursor-pointer disabled:opacity-60"
                />
                <Input
                  value={form.accentColor}
                  disabled={!canWrite}
                  onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))}
                  className="h-9 text-xs rounded-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Theme Mode</Label>
              <Select
                disabled={!canWrite}
                value={form.defaultThemeMode}
                onValueChange={(v) => setForm((p) => ({ ...p, defaultThemeMode: v as BrandingThemePayload['defaultThemeMode'] }))}
              >
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {THEME_MODE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Layout</Label>
              <Select
                disabled={!canWrite}
                value={form.defaultLayoutMode}
                onValueChange={(v) => setForm((p) => ({ ...p, defaultLayoutMode: v as BrandingThemePayload['defaultLayoutMode'] }))}
              >
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LAYOUT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Density</Label>
              <Select
                disabled={!canWrite}
                value={form.defaultDensity}
                onValueChange={(v) => setForm((p) => ({ ...p, defaultDensity: v as BrandingThemePayload['defaultDensity'] }))}
              >
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DENSITY_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Default Radius</Label>
              <Select
                disabled={!canWrite}
                value={form.defaultBorderRadius}
                onValueChange={(v) => setForm((p) => ({ ...p, defaultBorderRadius: v as BrandingThemePayload['defaultBorderRadius'] }))}
              >
                <SelectTrigger className="h-9 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RADIUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border p-3.5">
            <div>
              <p className="text-xs font-semibold text-foreground">Enforce Organization Brand Accent</p>
              <p className="text-[11px] text-muted-foreground">
                Locks user-level accent color overrides so every workstation uses organization brand colors. Does not restrict Light/Dark mode or accessibility settings.
              </p>
            </div>
            <Switch
              disabled={!canWrite}
              checked={form.enforceOrgPalette}
              onCheckedChange={(checked) => setForm((p) => ({ ...p, enforceOrgPalette: checked }))}
              aria-label="Enforce organization brand accent"
            />
          </div>

          {canWrite ? (
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => resetMutation.mutate()}
                disabled={resetMutation.isPending}
                className="rounded-xs text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Reset Org Defaults
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saveMutation.isPending}
                className="rounded-xs text-xs bg-primary text-primary-foreground"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" />
                {saveMutation.isPending ? 'Saving...' : 'Save Organization Defaults'}
              </Button>
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
};
