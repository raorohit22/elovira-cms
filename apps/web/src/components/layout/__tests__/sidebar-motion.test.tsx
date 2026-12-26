import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
  getDrawerStaggerStyle,
  MOTION_CLASSES,
  MOTION_EASING,
  MOTION_TIMING,
} from '@/config/motion';
import { useAuthStore } from '@/store/auth';
import { useLayoutStore } from '@/store/layout';
import { useModuleStore } from '@/store/module-navigation';
import { AppLayout } from '../AppLayout';
import { Sidebar } from '../Sidebar';

function createQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function seedSuperAdmin() {
  useAuthStore.setState({
    isAuthenticated: true,
    user: {
      id: 'usr_superadmin',
      email: 'admin@elovira.dev',
      fullName: 'System SuperAdmin',
      tenantId: 'system',
      roleIds: ['role_superadmin'],
      roles: ['SuperAdmin'],
      permissions: ['*'],
      isSuperAdmin: true,
      allowedBranches: ['*'],
      landingRoute: '/',
    },
  });
}

describe('Enterprise Sidebar Drawer & Layout Motion Architecture', () => {
  beforeEach(() => {
    useLayoutStore.getState().resetTheme();
    useModuleStore.setState({ activeModuleId: 'registrations', modulesDrawerOpen: false });
    seedSuperAdmin();
  });

  it('exposes centralized GPU motion tokens and capped stagger delays cleanly', () => {
    expect(MOTION_TIMING.drawerEnterMs).toBeGreaterThanOrEqual(300);
    expect(MOTION_TIMING.drawerEnterMs).toBeLessThanOrEqual(400);
    expect(MOTION_TIMING.overlayEnterMs).toBeGreaterThanOrEqual(200);
    expect(MOTION_TIMING.overlayEnterMs).toBeLessThanOrEqual(280);
    expect(MOTION_EASING.outExpo).toContain('cubic-bezier');

    expect(getDrawerStaggerStyle(0, false)).toBeUndefined();
    expect(getDrawerStaggerStyle(2, true)).toEqual({
      '--motion-stagger-delay': `${2 * MOTION_TIMING.staggerStepMs}ms`,
    });
    expect(getDrawerStaggerStyle(99, true)).toEqual({
      '--motion-stagger-delay': `${MOTION_TIMING.staggerMaxItems * MOTION_TIMING.staggerStepMs}ms`,
    });
  });

  it('wires synchronized Sheet/Popover/Accordion/Reduced-Motion CSS rules cleanly', () => {
    const indexCss = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    const motionCss = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');

    expect(indexCss).toContain('./styles/motion.css');
    expect(indexCss).toContain('html[data-motion="reduced"]');

    // Synchronized overlay/drawer enter & close + click guard while closing
    expect(motionCss).toContain('sheet-overlay-in');
    expect(motionCss).toContain('sheet-overlay-out');
    expect(motionCss).toContain('sheet-slide-in-left');
    expect(motionCss).toContain('sheet-slide-out-left');
    expect(motionCss).toContain('[data-slot="sheet-content"][data-state="closed"]');
    expect(motionCss).toContain('pointer-events: none;');

    // Nested accordion & portal flyouts + OS reduced-motion support
    expect(motionCss).toContain('grid-template-rows: 0fr;');
    expect(motionCss).toContain('grid-template-rows: 1fr;');
    expect(motionCss).toContain('[data-slot="popover-content"][data-state="open"]');
    expect(motionCss).toContain('[data-slot="tooltip-content"][data-state="open"]');
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('renders CSS Grid accordion transitions and active left indicator bar across expanded groups', () => {
    useLayoutStore.setState({ expandedNavGroups: ['clinic_patients'], rememberExpandedGroups: true });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <Sidebar />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(html).toContain(MOTION_CLASSES.shellAside);
    expect(html).toContain(MOTION_CLASSES.navActiveBar);
    expect(html).toContain('data-slot="accordion-content"');
    expect(html).toContain('data-open="true"');
    expect(html).toContain('data-open="false"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('rotate-90');
  });

  it('preserves motion semantics across all 5 layout variants (default, mini, hidden, full-width, horizontal)', () => {
    // 1. Default & Workspace Lockstep
    const defaultHtml = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <AppLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(defaultHtml).toContain(MOTION_CLASSES.shellAside);
    expect(defaultHtml).toContain(MOTION_CLASSES.shellWorkspace);

    // 2. Mini Rail with accessible Tooltip triggers + Popover flyouts
    useLayoutStore.getState().setLayoutMode('mini');
    const miniHtml = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <AppLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(miniHtml).toContain('data-mini="true"');
    expect(miniHtml).toContain('data-slot="tooltip-trigger"');
    expect(miniHtml).toContain('data-slot="popover-trigger"');

    // 3. Hidden Drawer & Staggered Items
    useLayoutStore.getState().setLayoutMode('hidden');
    useLayoutStore.getState().setDrawerOpen(true);
    const hiddenHtml = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <AppLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(hiddenHtml).toContain('data-testid="header-drawer-toggle"');

    // 4. Full-Width preserving lockstep sidebar & workspace transitions
    useLayoutStore.getState().setLayoutMode('full-width');
    const fullHtml = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <AppLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(fullHtml).toContain('data-full-width="true"');
    expect(fullHtml).toContain(MOTION_CLASSES.shellAside);

    // 5. Horizontal navigation bar keeping interactive chevrons & topbar transitions
    useLayoutStore.getState().setLayoutMode('horizontal');
    const horizHtml = renderToStaticMarkup(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <AppLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(horizHtml).toContain('data-slot="horizontal-nav"');
    expect(horizHtml).toContain('duration-[var(--motion-accordion)]');
  });
});
