/**
 * @fileoverview Frontend Security Center, Navigation, Sidebar & IP Validation Test Suite
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

import { NAVIGATION_REGISTRY, flattenNavigationItems } from '@/config/navigation';
import { isRouteAuthorized } from '@/config/route-permissions';
import { filterNavigationSections } from '@/lib/navigation-filter';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { useAuthStore } from '@/store/auth';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { IpRuleUsersCell } from '../components/IpRuleUsersCell';
import { UserAccountControlsTab } from '../components/UserAccountControlsTab';
import { isValidIpOrCidrInput } from '../utils/ip-validation';

function withProviders(node: React.ReactNode, initialPath = '/security/overview'): string {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Enterprise Security Center Frontend Suite', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      isLoading: false,
      error: null,
      errorCode: null,
      user: {
        id: 'usr_org_admin',
        email: 'orgadmin@elovira.dev',
        fullName: 'Clinic Org Admin',
        tenantId: 'tenant_1',
        roles: ['role_org_admin'],
        permissions: ['security:*', 'settings:*', 'users:*'],
        isSuperAdmin: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    });
  });

  it('validates IPv4, IPv6, and CIDR ranges on the client without false accepts', () => {
    expect(isValidIpOrCidrInput('192.168.1.100')).toBe(true);
    expect(isValidIpOrCidrInput('192.168.1.0/24')).toBe(true);
    expect(isValidIpOrCidrInput('2001:db8::/32')).toBe(true);
    expect(isValidIpOrCidrInput('192.168.1.1/33')).toBe(false);
    expect(isValidIpOrCidrInput('not-an-ip')).toBe(false);
  });

  it('exposes Administration -> Security only to authorized security roles and guards routes', () => {
    const adminPaths = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, {
        id: 'u_admin',
        roles: ['role_org_admin'],
        permissions: ['security:*'],
      }),
    ).map((i) => i.path);

    expect(adminPaths).toContain('/security/overview');
    expect(adminPaths).toContain('/security/ip-access-control');
    expect(adminPaths).toContain('/security/policies');
    expect(adminPaths).toContain('/security/audit');

    const doctorSubject = {
      id: 'u_doc',
      roles: ['role_doctor'],
      permissions: ['clinic:patients:*'],
    };
    const doctorPaths = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, doctorSubject),
    ).map((i) => i.path);
    expect(doctorPaths).not.toContain('/security/overview');
    expect(isRouteAuthorized('/security/ip-access-control', doctorSubject)).toBe(false);
    expect(isRouteAuthorized('/security/users', { id: 'u_sec', roles: ['custom_sec'], permissions: ['security.users.read'] })).toBe(true);
  });

  it('filters Settings navigation strictly by permissions and renders Security Center tabs without duplicate sidebar', () => {
    const shellHtml = withProviders(
      <SecurityLayoutShell title="Security Overview">
        <div>Content</div>
      </SecurityLayoutShell>,
      '/security/overview',
    );
    expect(shellHtml).toContain('Security Overview');
    expect(shellHtml).toContain('IP Access Control');
    expect(shellHtml).toContain('Trusted Networks');

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        roles: ['role_doctor'],
        permissions: ['clinic:patients:*'],
      },
    });
    const doctorUser = useAuthStore.getState().user!;
    const doctorNavPaths = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, doctorUser),
    ).map((item) => item.path);
    expect(doctorNavPaths).toContain('/profile-settings');
    expect(doctorNavPaths).not.toContain('/security/ip-access-control');
    expect(doctorNavPaths).not.toContain('/database-backup-settings');

    const settingsHtml = withProviders(
      <SettingsLayout title="Profile Settings">
        <div>Settings Body</div>
      </SettingsLayout>,
      '/profile-settings',
    );
    expect(settingsHtml).not.toContain('Account Settings');
    expect(settingsHtml).not.toContain('Database Backup');
  });

  it('renders independent user account suspension controls and Network/Account error banners cleanly', () => {
    const controlsHtml = withProviders(
      <UserAccountControlsTab
        onBlockCurrentIp={vi.fn()}
        profile={{
          user: {
            id: 'usr_target',
            email: 'nurse@elovira.dev',
            fullName: 'Nurse Sarah',
            avatarUrl: '',
            roles: ['Nurse'],
            accountStatus: 'active',
            mustChangePassword: false,
            currentIp: '203.0.113.55',
            isCurrentIpBlocked: false,
            activeSessionCount: 2,
            failedLoginsRecent: 0,
            untrustedDeviceCount: 1,
            sharedIpUserCount: 3,
          },
          activeSessions: [],
          ipHistory: [],
          devices: [],
          restrictions: [],
        }}
      />,
    );
    expect(controlsHtml).toContain('Suspend Account');
    expect(controlsHtml).toContain('Force Password Reset');
    expect(controlsHtml).toContain('Revoke All Sessions');
    expect(controlsHtml).toContain('Block Current IP');

    useAuthStore.setState({
      isAuthenticated: false,
      error: 'Access denied from IP 198.51.100.1',
      errorCode: 'IP_BLOCKED',
    });
    const loginHtml = withProviders(
      <LoginForm forgotPasswordPath="/forgot-password-cover" registerPath="/register-cover" />,
      '/login-cover',
    );
    expect(loginHtml).toContain('Network Access Restricted');
    expect(loginHtml).toContain('198.51.100.1');
  });

  it('renders attributed user details and external IP indicator for IP Access Control table rows', () => {
    const matchedHtml = withProviders(
      <IpRuleUsersCell
        onInspectUser={vi.fn()}
        rule={{
          id: 'ipr_1',
          tenantId: 'tenant_1',
          ipAddress: '203.0.113.45',
          cidr: '203.0.113.45/32',
          ipVersion: 4,
          action: 'block',
          ruleMode: 'single_ip',
          scope: 'tenant',
          reason: 'Shared desk block',
          status: 'active',
          hitCount: 2,
          createdAt: '2026-12-19T00:00:00.000Z',
          associatedUsersCount: 2,
          associatedUsers: [
            { id: 'u1', fullName: 'Dr. Sarah Chen', email: 'dr.chen@elovira.dev' },
            { id: 'u2', fullName: 'Nurse Sarah', email: 'nurse.sarah@elovira.dev' },
          ],
        }}
      />,
    );
    expect(matchedHtml).toContain('Dr. Sarah Chen');
    expect(matchedHtml).toContain('dr.chen@elovira.dev');
    expect(matchedHtml).toContain('Shared IP (2 users)');

    const externalHtml = withProviders(
      <IpRuleUsersCell
        onInspectUser={vi.fn()}
        rule={{
          id: 'ipr_2',
          tenantId: 'tenant_1',
          ipAddress: '198.51.100.99',
          cidr: '198.51.100.99/32',
          ipVersion: 4,
          action: 'block',
          ruleMode: 'single_ip',
          scope: 'tenant',
          reason: 'Anonymous scanner',
          status: 'active',
          hitCount: 5,
          createdAt: '2026-12-19T00:00:00.000Z',
          associatedUsersCount: 0,
          associatedUsers: [],
        }}
      />,
    );
    expect(externalHtml).toContain('No user login matched (external IP)');
  });
});
