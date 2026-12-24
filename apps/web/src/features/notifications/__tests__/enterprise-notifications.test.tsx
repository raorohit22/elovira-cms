/**
 * @fileoverview Vitest Suite for Enterprise Notification Center, Header Bell, Preferences & Governance (ELV-8 / ELV-26)
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type {
  NotificationCenterItem,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationPreferencesPayload,
} from '@elovira/contracts';
import { isRouteAuthorized } from '@/config/route-permissions';
import { useAuthStore, type AuthUser } from '@/store/auth';

const {
  mockUseNotificationSummary,
  mockUseNotificationCenter,
  mockUseNotificationDetail,
  mockUseNotificationPreferences,
  mockUseNotificationRules,
  mockUseNotificationDeliveries,
  mockUseNotificationRetentionPolicy,
} = vi.hoisted(() => ({
  mockUseNotificationSummary: vi.fn(),
  mockUseNotificationCenter: vi.fn(),
  mockUseNotificationDetail: vi.fn(),
  mockUseNotificationPreferences: vi.fn(),
  mockUseNotificationRules: vi.fn(),
  mockUseNotificationDeliveries: vi.fn(),
  mockUseNotificationRetentionPolicy: vi.fn(),
}));

vi.mock('@/lib/hooks/use-notifications-live', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/hooks/use-notifications-live')>();
  const noopMutation = () => ({ mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false });
  return {
    ...actual,
    useNotificationSummary: () => mockUseNotificationSummary(),
    useNotificationCenter: (...args: unknown[]) => mockUseNotificationCenter(...args),
    useNotificationDetail: (...args: unknown[]) => mockUseNotificationDetail(...args),
    useMarkNotificationRead: noopMutation,
    useMarkNotificationUnread: noopMutation,
    useArchiveNotification: noopMutation,
    useDismissNotification: noopMutation,
    useMarkAllNotificationsRead: noopMutation,
    useBulkNotificationAction: noopMutation,
    useNotificationPreferences: () => mockUseNotificationPreferences(),
    useUpdateNotificationPreferences: noopMutation,
    useNotificationRules: () => mockUseNotificationRules(),
    useUpdateNotificationRule: noopMutation,
    useNotificationDeliveries: () => mockUseNotificationDeliveries(),
    useRetryNotificationDelivery: noopMutation,
    useNotificationRetentionPolicy: () => mockUseNotificationRetentionPolicy(),
    useUpdateNotificationRetentionPolicy: noopMutation,
  };
});

import { NotificationDropdown } from '@/components/common/NotificationDropdown';
import { NotificationCenterView } from '../components/NotificationCenterView';
import { NotificationDetailPanel } from '../components/NotificationDetailPanel';
import { NotificationGovernanceView } from '../components/NotificationGovernanceView';
import { AccountNotificationsView } from '@/features/settings/components/account/notifications/AccountNotificationsView';
import {
  groupNotifications,
  resolveSafeNotificationNavigation,
} from '../utils/notification-presentation';

const SAMPLE_SUMMARY: NotificationInboxSummary = {
  total: 120,
  unreadCount: 112,
  mentionsUnreadCount: 3,
  importantUnreadCount: 5,
  readCount: 8,
  archivedCount: 2,
};

const SAMPLE_ITEMS: NotificationCenterItem[] = [
  {
    id: 'notif_1',
    tenantId: 'tenant_1',
    recipientId: 'usr_doc_1',
    actorId: 'usr_nurse_1',
    actor: { id: 'usr_nurse_1', name: 'Sarah Connor', email: 'nurse@elovira.dev' },
    category: 'clinical',
    type: 'clinic.vitals.critical',
    title: 'Critical Vitals Alert (PAT-1024)',
    body: 'SpO2 crossed safety threshold for PAT-1024.',
    priority: 'critical',
    status: 'unread',
    isRead: false,
    channel: 'in_app',
    sourceModule: 'vitals',
    entityType: 'critical_alert',
    entityId: 'calrt_1',
    entityReference: 'PAT-1024',
    actionMetadata: {
      primaryAction: {
        label: 'Review Critical Alerts',
        route: '/nurse-critical-alerts',
        requiredPermissions: ['clinic:vitals:read'],
      },
      secondaryActions: [
        {
          label: 'View Patients',
          route: '/clinic/patients',
          requiredPermissions: ['clinic:patients:read'],
        },
      ],
    },
    metadata: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif_2',
    tenantId: 'tenant_1',
    recipientId: 'usr_doc_1',
    category: 'system',
    type: 'security.alert.triggered',
    title: 'Security Rule Triggered',
    body: 'Unusual IP blocked by policy.',
    priority: 'high',
    status: 'read',
    isRead: true,
    channel: 'in_app',
    sourceModule: 'security',
    entityType: 'security_event',
    entityReference: 'SEC-88',
    actionMetadata: {
      primaryAction: {
        label: 'Open Security Center',
        route: '/security/suspicious-activity',
        requiredPermissions: ['security:read'],
      },
    },
    metadata: {},
    createdAt: new Date(Date.now() - 86_400_000 * 10).toISOString(),
    readAt: new Date().toISOString(),
  },
];

const SAMPLE_USER: AuthUser = {
  id: 'usr_doc_1',
  email: 'doctor@elovira.dev',
  fullName: 'Dr. Alice Smith',
  tenantId: 'tenant_1',
  roles: ['role_doctor'],
  permissions: ['clinic:patients:read', 'clinic:appointments:read'],
  isSuperAdmin: false,
};

function wrapWithProviders(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Enterprise Notification Center Frontend (ELV-8)', () => {
  it('renders header notification bell with 99+ overflow badge and ARIA label', () => {
    useAuthStore.setState({ user: SAMPLE_USER, isAuthenticated: true });
    mockUseNotificationSummary.mockReturnValue({ data: SAMPLE_SUMMARY });
    mockUseNotificationCenter.mockReturnValue({ data: undefined, isLoading: false, isError: false });

    const html = wrapWithProviders(<NotificationDropdown />);
    expect(html).toContain('data-testid="header-notifications-trigger"');
    expect(html).toContain('aria-label="Notifications (112 unread)"');
    expect(html).toContain('99+');
  });

  it('validates notification deep links against user permissions and falls back safely', () => {
    // Doctor has clinic:patients:read (secondary) but lacks clinic:vitals:read (primary)
    const clinicalNav = resolveSafeNotificationNavigation(SAMPLE_ITEMS[0], SAMPLE_USER);
    expect(clinicalNav.primaryAction?.route).toBe('/clinic/patients');
    expect(clinicalNav.hasBlockedTarget).toBe(false);

    // Doctor lacks security:read -> blocked fallback message returned cleanly
    const secNav = resolveSafeNotificationNavigation(SAMPLE_ITEMS[1], SAMPLE_USER);
    expect(secNav.primaryAction).toBeNull();
    expect(secNav.hasBlockedTarget).toBe(true);
    expect(secNav.blockedMessage).toContain('permissions');

    // Rejects unsafe non-internal protocols even for SuperAdmin
    const superAdmin: AuthUser = { ...SAMPLE_USER, isSuperAdmin: true, permissions: ['*'] };
    const xssItem: NotificationCenterItem = {
      ...SAMPLE_ITEMS[0],
      actionMetadata: { primaryAction: { label: 'Bad', route: 'javascript:alert(1)' } },
    };
    const xssNav = resolveSafeNotificationNavigation(xssItem, superAdmin);
    expect(xssNav.primaryAction).toBeNull();
    expect(xssNav.hasBlockedTarget).toBe(true);
  });

  it('groups notifications accurately by Date bucket and Category', () => {
    const byDate = groupNotifications(SAMPLE_ITEMS, 'date');
    expect(byDate.map((g) => g.groupLabel)).toEqual(['Today', 'Earlier']);

    const byCategory = groupNotifications(SAMPLE_ITEMS, 'category');
    expect(byCategory.map((g) => g.groupLabel)).toEqual([
      'Clinical & Diagnostics',
      'Security & System',
    ]);
  });

  it('renders NotificationCenterView with category tabs, grouped feed, bulk controls, and detail inspector', () => {
    useAuthStore.setState({ user: SAMPLE_USER, isAuthenticated: true });
    const feedRes: NotificationInboxResponse = {
      items: SAMPLE_ITEMS,
      total: 2,
      page: 1,
      pageSize: 25,
      hasMore: false,
      summary: SAMPLE_SUMMARY,
    };
    mockUseNotificationCenter.mockReturnValue({
      data: feedRes,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    mockUseNotificationDetail.mockReturnValue({ data: SAMPLE_ITEMS[0] });

    const html = wrapWithProviders(<NotificationCenterView />);
    expect(html).toContain('Notification Center');
    expect(html).toContain('All Notifications');
    expect(html).toContain('Critical Vitals Alert (PAT-1024)');
    expect(html).toContain('Today (1)');
    expect(html).toContain('Earlier (1)');

    const detailHtml = wrapWithProviders(
      <NotificationDetailPanel
        item={SAMPLE_ITEMS[1]}
        onMarkRead={vi.fn()}
        onMarkUnread={vi.fn()}
        onArchive={vi.fn()}
        onDismiss={vi.fn()}
      />,
    );
    expect(detailHtml).toContain('Security Rule Triggered');
    expect(detailHtml).toContain('do not permit opening');
  });

  it('renders AccountNotificationsView (Quiet Hours & real channel states) and Admin Governance View', () => {
    const prefsPayload: NotificationPreferencesPayload = {
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      timezone: 'Asia/Kolkata',
      bypassDndForCritical: true,
      defaultFrequency: 'immediate',
      categories: [
        {
          category: 'clinical',
          label: 'Clinical & Diagnostics',
          description: 'Abnormal vitals and lab alerts',
          inAppEnabled: true,
          emailEnabled: true,
          smsEnabled: false,
          whatsappEnabled: false,
          frequency: 'immediate',
        },
      ],
      channels: [
        { channel: 'in_app', label: 'In-App Inbox', configured: true, enabled: true },
        { channel: 'push', label: 'Browser Push', configured: false, enabled: false, reason: 'Not configured' },
      ],
    };
    mockUseNotificationPreferences.mockReturnValue({
      data: prefsPayload,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    const prefsHtml = wrapWithProviders(<AccountNotificationsView />);
    expect(prefsHtml).toContain('Do Not Disturb (Quiet Hours)');
    expect(prefsHtml).toContain('Not configured');
    expect(prefsHtml).toContain('Clinical &amp; Diagnostics');

    useAuthStore.setState({
      user: { ...SAMPLE_USER, permissions: ['notifications:rules:read', 'notifications:rules:manage'] },
      isAuthenticated: true,
    });
    mockUseNotificationRules.mockReturnValue({ data: [], isLoading: false });
    mockUseNotificationDeliveries.mockReturnValue({ data: [], isLoading: false, refetch: vi.fn() });
    mockUseNotificationRetentionPolicy.mockReturnValue({
      data: { readRetentionDays: 90, archivedRetentionDays: 180, dismissedRetentionDays: 30, deliveryLogRetentionDays: 90 },
    });

    const govHtml = wrapWithProviders(<NotificationGovernanceView />);
    expect(govHtml).toContain('Notification Governance &amp; Monitoring');
    expect(govHtml).toContain('Event Rules');

    expect(isRouteAuthorized('/notifications', SAMPLE_USER)).toBe(true);
    expect(isRouteAuthorized('/settings/notifications', SAMPLE_USER)).toBe(true);
    expect(isRouteAuthorized('/notification-governance-settings', SAMPLE_USER)).toBe(false);
    expect(
      isRouteAuthorized('/notification-governance-settings', {
        ...SAMPLE_USER,
        permissions: ['notifications:rules:read'],
      }),
    ).toBe(true);
  });
});
