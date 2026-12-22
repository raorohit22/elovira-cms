import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/store/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/auth')>();
  type StoreState = ReturnType<typeof actual.useAuthStore.getState>;
  const storeProxy = function useAuthStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useAuthStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useAuthStore);
  return { ...actual, useAuthStore: storeProxy };
});

vi.mock('@/store/enterprise-context', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/enterprise-context')>();
  type StoreState = ReturnType<typeof actual.useEnterpriseContext.getState>;
  const storeProxy = function useEnterpriseContextProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useEnterpriseContext.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useEnterpriseContext);
  return { ...actual, useEnterpriseContext: storeProxy };
});

vi.mock('@/store/layout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/layout')>();
  type StoreState = ReturnType<typeof actual.useLayoutStore.getState>;
  const storeProxy = function useLayoutStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useLayoutStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useLayoutStore);
  return { ...actual, useLayoutStore: storeProxy };
});

import {
  COMPACT_SIDEBAR_WIDTH_BOUNDS,
  DEFAULT_LAYOUT_PREFERENCES,
  SIDEBAR_WIDTH_BOUNDS,
  normalizeExpandedGroupIds,
  normalizeLayoutPreferences,
  resolveShellGeometry,
} from '@/features/layout-engine/layout-config';
import { applyAppearanceToDocument } from '@/lib/appearance-runtime';
import { useAuthStore } from '@/store/auth';
import { useLayoutStore } from '@/store/layout';
import { LAYOUT_OPTIONS } from '@/features/settings/constants/appearance-presets';
import { LayoutInterfaceSection } from '@/features/settings/components/account/appearance/LayoutInterfaceSection';
import { AppLayout } from '../AppLayout';
import { Header } from '../Header';
import { HorizontalNav } from '../HorizontalNav';
import { Sidebar } from '../Sidebar';
import { WorkspaceContainer } from '../WorkspaceContainer';
import {
  computeNestedFlyoutPosition,
  computeTopDropdownPosition,
} from '../horizontal-nav-position';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function seedAdminUser() {
  useAuthStore.setState({
    isAuthenticated: true,
    user: {
      id: 'usr_superadmin_system',
      email: 'admin@elovira.dev',
      fullName: 'System SuperAdmin',
      tenantId: 'system',
      roleIds: ['role_superadmin'],
      roles: ['SuperAdmin'],
      roleDefinitions: [
        {
          id: 'role_superadmin',
          code: 'role_superadmin',
          name: 'SuperAdmin',
          category: 'system',
          isSystem: true,
        },
      ],
      permissions: ['*'],
      isSuperAdmin: true,
      allowedBranches: ['*'],
      landingRoute: '/',
    },
  });
}

describe('Enterprise Application Layout Engine', () => {
  beforeEach(() => {
    useLayoutStore.getState().resetTheme();
    seedAdminUser();
  });

  describe('Pure geometry resolution & preference normalization', () => {
    it('calculates deterministic geometry for all five modes with zero hover shift', () => {
      const def = resolveShellGeometry({
        ...DEFAULT_LAYOUT_PREFERENCES,
        layoutMode: 'default',
        desktopSidebarCollapsed: false,
        sidebarHovered: false,
      });
      expect(def.hasDesktopSidebar).toBe(true);
      expect(def.desktopWorkspaceMarginPx).toBe(276);
      expect(def.showHeaderCollapseButton).toBe(true);
      expect(def.isFullWidthWorkspace).toBe(false);

      // Mini hover expands floating aside without shifting workspace margin
      const miniHover = resolveShellGeometry({
        ...DEFAULT_LAYOUT_PREFERENCES,
        layoutMode: 'mini',
        desktopSidebarCollapsed: false,
        sidebarHovered: true,
      });
      expect(miniHover.isDesktopSidebarRail).toBe(true);
      expect(miniHover.isOverlayExpanded).toBe(true);
      expect(miniHover.desktopWorkspaceMarginPx).toBe(70);
      expect(miniHover.desktopAsideWidthPx).toBe(276);

      // Hidden keeps desktop margin 0 and relies on universal header drawer button
      const hidden = resolveShellGeometry({
        ...DEFAULT_LAYOUT_PREFERENCES,
        layoutMode: 'hidden',
        desktopSidebarCollapsed: true,
        sidebarHovered: true,
      });
      expect(hidden.navigationKind).toBe('hidden-drawer');
      expect(hidden.hasDesktopSidebar).toBe(false);
      expect(hidden.desktopWorkspaceMarginPx).toBe(0);
      expect(hidden.showHeaderDrawerButton).toBe(true);
      expect(hidden.showHeaderCollapseButton).toBe(false);

      // Full Width preserves navigation sidebar while opening edge-to-edge workspace
      const fullWidth = resolveShellGeometry({
        ...DEFAULT_LAYOUT_PREFERENCES,
        layoutMode: 'full-width',
        desktopSidebarCollapsed: false,
        sidebarHovered: false,
      });
      expect(fullWidth.hasDesktopSidebar).toBe(true);
      expect(fullWidth.desktopWorkspaceMarginPx).toBe(276);
      expect(fullWidth.isFullWidthWorkspace).toBe(true);
      expect(fullWidth.showHeaderCollapseButton).toBe(true);

      // Horizontal disables vertical desktop sidebar and keeps drawer trigger for < lg
      const horizontal = resolveShellGeometry({
        ...DEFAULT_LAYOUT_PREFERENCES,
        layoutMode: 'horizontal',
        desktopSidebarCollapsed: false,
        sidebarHovered: false,
      });
      expect(horizontal.navigationKind).toBe('horizontal');
      expect(horizontal.hasDesktopSidebar).toBe(false);
      expect(horizontal.desktopWorkspaceMarginPx).toBe(0);
    });

    it('sanitizes corrupt or out-of-bounds persisted preferences safely', () => {
      const normalized = normalizeLayoutPreferences({
        layoutMode: 'unknown-mode',
        sidebarWidth: 999,
        compactSidebarWidth: 10,
        navDensity: 'extreme',
        groupExpansionMode: 'bogus',
        stickyHeader: 'yes',
      });

      expect(normalized.layoutMode).toBe('default');
      expect(normalized.sidebarWidth).toBe(SIDEBAR_WIDTH_BOUNDS.max);
      expect(normalized.compactSidebarWidth).toBe(COMPACT_SIDEBAR_WIDTH_BOUNDS.min);
      expect(normalized.navDensity).toBe('comfortable');
      expect(normalized.groupExpansionMode).toBe('multi');
      expect(normalized.stickyHeader).toBe(true);

      expect(normalizeExpandedGroupIds(['grp-1', '', null, 'grp-1', 'grp-2'])).toEqual([
        'grp-1',
        'grp-2',
      ]);
    });
  });

  describe('Store state separation & accordion behavior', () => {
    it('isolates drawer state from desktop collapse and clears ephemeral flags on mode switch', () => {
      const store = useLayoutStore.getState();

      store.setLayoutMode('hidden');
      store.toggleDrawer();
      expect(useLayoutStore.getState().drawerOpen).toBe(true);
      expect(useLayoutStore.getState().desktopSidebarCollapsed).toBe(false);

      store.setLayoutMode('default');
      expect(useLayoutStore.getState().drawerOpen).toBe(false);

      store.toggleDesktopCollapse();
      expect(useLayoutStore.getState().desktopSidebarCollapsed).toBe(true);
      expect(useLayoutStore.getState().drawerOpen).toBe(false);
    });

    it('supports multi-group and accordion expansion modes + persistence toggle', () => {
      const store = useLayoutStore.getState();
      store.setGroupExpansionMode('multi');
      store.toggleNavGroup('clinical');
      store.toggleNavGroup('finance');
      expect(useLayoutStore.getState().expandedNavGroups).toEqual(['clinical', 'finance']);

      store.setGroupExpansionMode('accordion');
      store.toggleNavGroup('reports');
      expect(useLayoutStore.getState().expandedNavGroups).toEqual(['reports']);

      store.setRememberExpandedGroups(false);
      expect(useLayoutStore.getState().expandedNavGroups).toEqual([]);
    });

    it('clamps configurable widths and supports DOM attribute application safely in SSR', () => {
      const store = useLayoutStore.getState();
      store.setSidebarWidth(296);
      store.setCompactSidebarWidth(88);
      store.setStickyHeader(false);
      store.setFullWidthWorkspace(true);
      store.setNavDensity('compact');
      store.setShowNavIcons(false);

      const s = useLayoutStore.getState();
      expect(s.sidebarWidth).toBe(296);
      expect(s.compactSidebarWidth).toBe(88);
      expect(s.stickyHeader).toBe(false);
      expect(s.fullWidthWorkspace).toBe(true);
      expect(s.navDensity).toBe('compact');
      expect(s.showNavIcons).toBe(false);
      expect(applyAppearanceToDocument(s)).toBe('light');

      // Synchronizes Edge-to-Edge switch cleanly with 'full-width' layout preset
      store.setLayoutMode('full-width');
      expect(useLayoutStore.getState().fullWidthWorkspace).toBe(true);
      store.setFullWidthWorkspace(false);
      expect(useLayoutStore.getState().layoutMode).toBe('default');
      expect(useLayoutStore.getState().fullWidthWorkspace).toBe(false);

      // Switching away from 'full-width' preset resets fullWidthWorkspace to contained default
      store.setLayoutMode('full-width');
      store.setLayoutMode('mini');
      expect(useLayoutStore.getState().layoutMode).toBe('mini');
      expect(useLayoutStore.getState().fullWidthWorkspace).toBe(false);
    });
  });

  describe('Layout mode rendering & accessibility attributes', () => {
    it('renders hidden mode with universal header drawer trigger and zero desktop vertical aside', () => {
      useLayoutStore.getState().setLayoutMode('hidden');
      const qc = createTestQueryClient();
      const html = renderToStaticMarkup(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={['/']}>
            <AppLayout />
          </MemoryRouter>
        </QueryClientProvider>,
      );

      expect(html).toContain('data-layout="hidden"');
      expect(html).toContain('--workspace-desktop-margin:0px');
      expect(html).toContain('data-testid="header-drawer-toggle"');
      expect(html).not.toContain('data-sidebar-shell="desktop"');
      expect(html).not.toContain('data-testid="header-collapse-toggle"');
      expect(html).toContain('aria-label="Open navigation menu"');

      // Header omits Settings, Lock Screen, and Theme Toggle buttons while keeping Calendar & semantic topbar contrast tokens
      expect(html).not.toContain('aria-label="Settings"');
      expect(html).not.toContain('aria-label="Lock Screen"');
      expect(html).not.toContain('aria-label="Switch to dark mode"');
      expect(html).not.toContain('aria-label="Switch to light mode"');
      expect(html).toContain('aria-label="Calendar"');
      expect(html).toContain('bg-[var(--topbar-control-bg)]');
    });

    it('renders mini mode with accessible popover triggers for grouped routes and non-shifting margin', () => {
      useLayoutStore.getState().setLayoutMode('mini');
      const qc = createTestQueryClient();
      const html = renderToStaticMarkup(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={['/']}>
            <AppLayout />
          </MemoryRouter>
        </QueryClientProvider>,
      );

      expect(html).toContain('data-layout="mini"');
      expect(html).toContain('--workspace-desktop-margin:70px');
      expect(html).toContain('data-sidebar-shell="desktop"');
      expect(html).toContain('data-mini="true"');
      expect(html).toContain('data-slot="popover-trigger"');
    });

    it('renders full-width mode preserving persistent sidebar and maximizes workspace over contained mode', () => {
      useLayoutStore.getState().setLayoutMode('default');
      const containedHtml = renderToStaticMarkup(
        <MemoryRouter initialEntries={['/']}>
          <WorkspaceContainer isFullWidthWorkspace={false} appTitle="Elovira" homePath="/">
            <div className="elovira-flow-container max-w-4xl">Patient Intake</div>
          </WorkspaceContainer>
        </MemoryRouter>,
      );
      expect(containedHtml).toContain('data-full-width="false"');
      expect(containedHtml).toContain('max-w-[1160px] mx-auto');

      useLayoutStore.getState().setLayoutMode('full-width');
      const html = renderToStaticMarkup(
        <MemoryRouter initialEntries={['/']}>
          <Sidebar />
          <WorkspaceContainer isFullWidthWorkspace appTitle="Elovira" homePath="/">
            <div className="elovira-flow-container max-w-4xl">Patient Intake</div>
          </WorkspaceContainer>
        </MemoryRouter>,
      );

      expect(html).toContain('data-sidebar-shell="desktop"');
      expect(html).toContain('data-slot="workspace-container"');
      expect(html).toContain('data-full-width="true"');
      expect(html).toContain('max-w-none');
      expect(html).not.toContain('max-w-[1160px]');
      // Sidebar section headers & active items rely on custom surface tokens so contrast holds on any sidebar theme
      expect(html).toContain('text-[var(--sidebar-muted)]');
      expect(html).toContain('bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]');

      // Strictly one collapse button in full-width (in Header, never duplicated inside Sidebar)
      const qc = createTestQueryClient();
      const shellExpanded = renderToStaticMarkup(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={['/']}>
            <Header />
            <Sidebar />
          </MemoryRouter>
        </QueryClientProvider>,
      );
      expect((shellExpanded.match(/aria-label="Collapse sidebar"/g) ?? []).length).toBe(1);

      // Hovering collapsed full-width rail elevates sidebar overlay (z-50) above header searchbar (z-30)
      useLayoutStore.getState().setDesktopSidebarCollapsed(true);
      useLayoutStore.getState().setSidebarHovered(true);
      const shellHovered = renderToStaticMarkup(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={['/']}>
            <Header />
            <Sidebar />
          </MemoryRouter>
        </QueryClientProvider>,
      );
      expect(shellHovered).toContain('data-overlay-expanded="true"');
      expect(shellHovered).toContain('z-50 shadow-2xl');
      expect(shellHovered).toContain('z-30 flex h-[var(--topbar-height)]');
    });

    it('renders horizontal bar with single-row menubar, badges, ARIA attrs, and sticky toggle', () => {
      const store = useLayoutStore.getState();
      store.setLayoutMode('horizontal');
      store.setStickyHeader(false);
      const qc = createTestQueryClient();

      const html = renderToStaticMarkup(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={['/']}>
            <Header />
            <Sidebar />
            <HorizontalNav />
          </MemoryRouter>
        </QueryClientProvider>,
      );

      expect(html).not.toContain('data-sidebar-shell="desktop"');
      expect(html).toContain('data-slot="horizontal-nav"');
      expect(html).toContain('role="menubar"');
      expect(html).toContain('aria-haspopup="menu"');
      expect(html).toContain('data-topbar-sticky="false"');
      expect(html).not.toContain('sticky top-[var(--topbar-height)]');

      // Viewport clamping & scroll budget for deep cascading horizontal submenus
      const topPos = computeTopDropdownPosition({
        triggerRect: { top: 56, bottom: 96, left: 1120, right: 1200, width: 80, height: 40 },
        panelWidth: 224,
        panelHeight: 540,
        preferredAlign: 'right',
        viewportWidth: 1280,
        viewportHeight: 720,
      });
      expect(topPos.top).toBe(98);
      expect(topPos.maxHeight).toBe(614);
      expect(topPos.left + 224).toBeLessThanOrEqual(1272);

      // Nested flyout near bottom edge shifts upward so bottom links stay visible inside viewport
      const bottomNested = computeNestedFlyoutPosition({
        anchorRect: { top: 610, bottom: 644, left: 976, right: 1200, width: 224, height: 34 },
        panelWidth: 224,
        panelHeight: 240,
        preferredSide: 'left',
        viewportWidth: 1280,
        viewportHeight: 720,
      });
      expect(bottomNested.side).toBe('left');
      expect(bottomNested.top).toBe(472);
      expect(bottomNested.top + 240).toBeLessThanOrEqual(712);

      // Oversized tall nested list caps maxHeight inside viewport for scrollable access
      const tallNested = computeNestedFlyoutPosition({
        anchorRect: { top: 320, bottom: 354, left: 260, right: 484, width: 224, height: 34 },
        panelWidth: 224,
        panelHeight: 680,
        preferredSide: 'right',
        viewportWidth: 1280,
        viewportHeight: 600,
      });
      expect(tallNested.top).toBe(8);
      expect(tallNested.maxHeight).toBe(584);
    });

    it('provides dedicated SVG previews for all 5 modes and renders Settings enterprise controls', () => {
      const imgs = LAYOUT_OPTIONS.map((o) => o.img);
      expect(new Set(imgs).size).toBe(5);
      const hiddenOpt = LAYOUT_OPTIONS.find((o) => o.value === 'hidden');
      const fullWidthOpt = LAYOUT_OPTIONS.find((o) => o.value === 'full-width');
      expect(hiddenOpt?.img).toBeTruthy();
      expect(hiddenOpt?.img).not.toBe(fullWidthOpt?.img);
      expect(decodeURIComponent(hiddenOpt?.img ?? '')).toContain('Slide-Over Navigation Drawer');

      const html = renderToStaticMarkup(<LayoutInterfaceSection />);
      expect(html).toContain('Expanded Sidebar Width');
      expect(html).toContain('Mini Icon Rail Width');
      expect(html).toContain('Expand Mini Rail on Hover');
      expect(html).toContain('Sticky Header &amp; Horizontal Bar');
      expect(html).toContain('Edge-to-Edge Full-Width Content');
      expect(html).toContain('Remember Expanded Groups');
      expect(html).toContain('Show Navigation Icons');
      expect(html).not.toContain('Show Module Badges');
    });
  });
});
