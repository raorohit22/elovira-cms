/**
 * @fileoverview Global Enterprise Context Store (White-Label Branding, Active Locale & Branch Scope)
 * @module store/enterprise-context
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api-client';

export interface BrandingState {
  appTitle: string;
  logoUrl?: string;
  logoDarkUrl?: string;
  faviconUrl?: string;
  copyrightNotice: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  defaultThemeMode?: 'light' | 'dark' | 'system';
  defaultLayoutMode?: 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';
  defaultSidebarColor?: string;
  defaultTopbarColor?: string;
  defaultThemeColor?: string;
  defaultDensity?: 'comfortable' | 'compact' | 'ultra-compact';
  defaultBorderRadius?: 'sharp' | 'default' | 'rounded';
  enforceOrgPalette?: boolean;
}

const DEFAULT_BRANDING: BrandingState = {
  appTitle: 'Elovira Healthcare',
  copyrightNotice: '© 2026 Elovira Healthcare. All rights reserved.',
  primaryColor: '#2563EB',
  secondaryColor: '#4F46E5',
  accentColor: '#0B1F44',
};

const BUILTIN_DICTIONARY: Record<string, Record<string, Record<string, string>>> = {
  'en-US': {
    nav: {
      dashboard: 'Dashboard',
      patients: 'Patients',
      assessments: 'Clinical Assessments',
      insights: 'Clinical Insights',
      diabetes: 'Diabetes Care',
      camps: 'Medical Camps',
      locations: 'Locations & Branches',
    },
    common: {
      save: 'Save Changes',
      cancel: 'Cancel',
      search: 'Search...',
      loading: 'Loading...',
    },
  },
  'es-ES': {
    nav: {
      dashboard: 'Panel Principal',
      patients: 'Pacientes',
      assessments: 'Evaluaciones Clínicas',
      insights: 'Alertas Clínicas (CDS)',
      diabetes: 'Cuidado de Diabetes',
      camps: 'Campañas Médicas',
      locations: 'Sedes y Sucursales',
    },
    common: {
      save: 'Guardar Cambios',
      cancel: 'Cancelar',
      search: 'Buscar...',
      loading: 'Cargando...',
    },
  },
  'ar-SA': {
    nav: {
      dashboard: 'لوحة التحكم',
      patients: 'المرضى',
      assessments: 'التقييمات السريرية',
      insights: 'الرؤى السريرية',
      diabetes: 'رعاية السكري',
      camps: 'المخيمات الطبية',
      locations: 'الفروع والمواقع',
    },
    common: {
      save: 'حفظ التغييرات',
      cancel: 'إلغاء',
      search: 'بحث...',
      loading: 'جاري التحميل...',
    },
  },
};

interface EnterpriseContextStore {
  branding: BrandingState;
  activeLocale: string;
  isRtl: boolean;
  selectedBranchId: string;
  dictionary: Record<string, Record<string, string>>;
  initialized: boolean;
  setSelectedBranchId: (branchId: string) => void;
  setActiveLocale: (localeCode: string, isRtl?: boolean) => Promise<void>;
  refreshBranding: () => Promise<void>;
  refreshDictionary: (localeCode?: string) => Promise<void>;
  bootstrapEnterpriseContext: () => Promise<void>;
  t: (namespace: string, key: string, fallback: string) => string;
}

function applyThemeTokens(branding: BrandingState, localeCode: string, isRtl: boolean): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--color-primary', branding.primaryColor);
  root.style.setProperty('--color-secondary', branding.secondaryColor);
  root.style.setProperty('--color-accent', branding.accentColor);
  root.dir = isRtl ? 'rtl' : 'ltr';
  root.lang = localeCode || 'en-US';
  if (branding.appTitle) {
    document.title = branding.appTitle;
  }
  if (branding.faviconUrl) {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = branding.faviconUrl;
    }
  }
}

export const useEnterpriseContext = create<EnterpriseContextStore>()(
  persist(
    (set, get) => ({
      branding: DEFAULT_BRANDING,
      activeLocale: 'en-US',
      isRtl: false,
      selectedBranchId: '',
      dictionary: BUILTIN_DICTIONARY['en-US'],
      initialized: false,

      setSelectedBranchId: (branchId) => set({ selectedBranchId: branchId }),

      setActiveLocale: async (localeCode, isRtlFlag) => {
        const rtl = isRtlFlag ?? localeCode.toLowerCase().startsWith('ar');
        const base = BUILTIN_DICTIONARY[localeCode] || BUILTIN_DICTIONARY['en-US'] || {};
        set({ activeLocale: localeCode, isRtl: rtl, dictionary: base });
        applyThemeTokens(get().branding, localeCode, rtl);
        await get().refreshDictionary(localeCode);
      },

      refreshBranding: async () => {
        try {
          const data = await apiClient.get<{
            theme?: Partial<BrandingState>;
            assets?: Partial<BrandingState>;
          }>('/branding/public');
          const next: BrandingState = {
            appTitle: data.assets?.appTitle || DEFAULT_BRANDING.appTitle,
            logoUrl: data.assets?.logoUrl,
            logoDarkUrl: data.assets?.logoDarkUrl,
            faviconUrl: data.assets?.faviconUrl,
            copyrightNotice: data.assets?.copyrightNotice || DEFAULT_BRANDING.copyrightNotice,
            primaryColor: data.theme?.primaryColor || DEFAULT_BRANDING.primaryColor,
            secondaryColor: data.theme?.secondaryColor || DEFAULT_BRANDING.secondaryColor,
            accentColor: data.theme?.accentColor || DEFAULT_BRANDING.accentColor,
            defaultThemeMode: data.theme?.defaultThemeMode,
            defaultLayoutMode: data.theme?.defaultLayoutMode,
            defaultSidebarColor: data.theme?.defaultSidebarColor,
            defaultTopbarColor: data.theme?.defaultTopbarColor,
            defaultThemeColor: data.theme?.defaultThemeColor,
            defaultDensity: data.theme?.defaultDensity,
            defaultBorderRadius: data.theme?.defaultBorderRadius,
            enforceOrgPalette: data.theme?.enforceOrgPalette,
          };
          set({ branding: next, initialized: true });
          applyThemeTokens(next, get().activeLocale, get().isRtl);
        } catch {
          set({ initialized: true });
        }
      },

      refreshDictionary: async (localeOverride) => {
        const locale = localeOverride || get().activeLocale;
        const base = BUILTIN_DICTIONARY[locale] || {};
        try {
          const remote = await apiClient.get<Record<string, Record<string, string>>>(
            `/localization/dictionary?locale=${encodeURIComponent(locale)}`,
          );
          const merged: Record<string, Record<string, string>> = { ...base };
          for (const [ns, entries] of Object.entries(remote || {})) {
            merged[ns] = { ...(merged[ns] || {}), ...entries };
          }
          set({ dictionary: merged });
        } catch {
          set({ dictionary: base });
        }
      },

      bootstrapEnterpriseContext: async () => {
        const { branding, activeLocale, isRtl } = get();
        applyThemeTokens(branding, activeLocale, isRtl);
        await Promise.all([get().refreshBranding(), get().refreshDictionary(activeLocale)]);
      },

      t: (namespace, key, fallback) => {
        const state = get();
        return state.dictionary?.[namespace]?.[key] || BUILTIN_DICTIONARY[state.activeLocale]?.[namespace]?.[key] || fallback;
      },
    }),
    {
      name: 'elovira-enterprise-context',
      partialize: (state) => ({
        branding: state.branding,
        activeLocale: state.activeLocale,
        isRtl: state.isRtl,
        selectedBranchId: state.selectedBranchId,
      }),
    },
  ),
);
