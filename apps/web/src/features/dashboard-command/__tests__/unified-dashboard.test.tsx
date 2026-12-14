import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { NAVIGATION_REGISTRY, flattenNavigationItems } from '@/config/navigation';
import { isRouteAuthorized, resolveDefaultLandingRoute } from '@/config/route-permissions';
import { filterNavigationSections } from '@/lib/navigation-filter';
import type { PermissionSubject } from '@/lib/permissions';
import {
  getAuthorizedSectionsClient,
  getAuthorizedViewsClient,
  isDashboardViewAuthorizedClient,
  nextWidgetSize,
} from '../constants/dashboard-catalog';
import { DashboardViewTabs } from '../components/DashboardViewTabs';

describe('Unified Enterprise Dashboard Architecture', () => {
  it('exposes exactly one Dashboard link under Main sidebar navigation for all roles', () => {
    const dashboardEntries = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, {
        id: 'sa',
        roles: ['role_superadmin'],
        permissions: ['*'],
        isSuperAdmin: true,
      }),
    ).filter((item) => item.id.startsWith('dash_') || item.title.toLowerCase().includes('dashboard'));

    expect(dashboardEntries).toHaveLength(1);
    expect(dashboardEntries[0]?.title).toBe('Dashboard');
    expect(dashboardEntries[0]?.path).toBe('/');
  });

  it('enforces permission-controlled sections, tabs, and direct URL view authorization', () => {
    const customAccountant: PermissionSubject = {
      id: 'u_acc',
      roles: ['role_accountant'],
      permissions: ['clinic:finance:read', 'clinic:reports:read'],
    };

    expect(getAuthorizedSectionsClient(customAccountant)).toEqual(['financial', 'reports']);
    const views = getAuthorizedViewsClient(customAccountant);
    expect(views.map((v) => v.id)).toEqual(['overview', 'financial', 'reports']);

    expect(isDashboardViewAuthorizedClient('financial', customAccountant)).toBe(true);
    expect(isDashboardViewAuthorizedClient('clinical', customAccountant)).toBe(false);
    expect(isRouteAuthorized('/?view=financial', customAccountant)).toBe(true);
    expect(isRouteAuthorized('/?view=clinical', customAccountant)).toBe(false);
    expect(isRouteAuthorized('/?view=pharmacy', customAccountant)).toBe(false);

    const tabsHtml = renderToStaticMarkup(
      <MemoryRouter>
        <DashboardViewTabs views={views} activeView="financial" onSelectView={() => undefined} />
      </MemoryRouter>,
    );
    expect(tabsHtml).toContain('>Financial</span>');
    expect(tabsHtml).toContain('>Reports</span>');
    expect(tabsHtml).not.toContain('>Clinical</span>');
    expect(tabsHtml).not.toContain('>Pharmacy</span>');
  });

  it('combines multi-role permissions seamlessly without cross-role leakage', () => {
    const multiRole: PermissionSubject = {
      id: 'u_multi',
      roles: ['role_doctor', 'role_pharmacist'],
      permissions: ['clinic:doctor-portal:*', 'clinic:pharmacy:*', 'clinic:patients:read'],
    };

    const sections = getAuthorizedSectionsClient(multiRole);
    expect(sections).toEqual(['clinical', 'pharmacy', 'patients']);
    expect(resolveDefaultLandingRoute(multiRole)).toBe('/?view=clinical');
    expect(isRouteAuthorized('/?view=pharmacy', multiRole)).toBe(true);
    expect(isRouteAuthorized('/?view=admin', multiRole)).toBe(false);
  });

  it('cycles widget layout span sizes deterministically', () => {
    expect(nextWidgetSize('sm')).toBe('md');
    expect(nextWidgetSize('md')).toBe('lg');
    expect(nextWidgetSize('lg')).toBe('full');
    expect(nextWidgetSize('full')).toBe('sm');
  });
});
