/**
 * @fileoverview Frontend Verification Tests for Global Dynamic Role Name Display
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

vi.mock('@elovira/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@elovira/ui')>();
  return {
    ...actual,
    DropdownMenu: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    DropdownMenuTrigger: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    DropdownMenuContent: ({ children }: { children?: React.ReactNode }) => (
      <div data-testid="dropdown-content">{children}</div>
    ),
    DropdownMenuItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    DropdownMenuSeparator: () => <hr />,
    Modal: ({ isOpen, children, title }: { isOpen?: boolean; children?: React.ReactNode; title?: string }) =>
      isOpen ? <div data-testid="modal">{title}{children}</div> : null,
    Sheet: ({ open, children }: { open?: boolean; children?: React.ReactNode }) =>
      open ? <div data-testid="sheet">{children}</div> : null,
    SheetContent: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SheetHeader: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SheetTitle: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SheetDescription: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    Select: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SelectTrigger: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SelectValue: ({ placeholder }: { placeholder?: string }) => <span>{placeholder}</span>,
    SelectContent: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    SelectItem: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  };
});

import { useAuthStore } from '@/store/auth';
import { useFastLockStore } from '@/store/fast-lock';
import {
  formatUserRolesLabel,
  getDisplayRoleNames,
  getPrimaryRoleLabel,
  resolveRoleTokensToNames,
} from '@/lib/role-display';
import { ProfileDropdown } from '@/components/common/ProfileDropdown';
import { LockScreen } from '@/features/fast-lock/components/LockScreen';
import { ChatSidebar } from '@/features/chat/components/ChatSidebar';
import { MemberDashboardView } from '@/features/dashboard/components/MemberDashboardView';
import { UsersTableView } from '@/features/administration/users/components/UsersTableView';
import { RolesTableView } from '@/features/administration/roles-permissions/components/RolesTableView';
import { AccessPoliciesView } from '@/features/security/views/AccessPoliciesView';
import { SECURITY_KEYS } from '@/features/security/hooks/useSecurityCenter';
import { ContactTableView } from '@/features/contacts/components/ContactTableView';
import { StaffsTableView } from '@/features/hrm/staffs/components/StaffsTableView';
import { UserAccessWorkbenchModal } from '@/features/administration/users/components/UserAccessWorkbenchModal';
import { IamAuditLogsPanel } from '@/features/administration/iam-console/components/IamAuditLogsPanel';
import { AddContactModal } from '@/features/contacts/components/AddContactModal';

function withProviders(node: React.ReactNode): string {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Dynamic Role Display Across Elovira UI', () => {
  beforeEach(() => {
    useFastLockStore.getState().resetFastLockState();
    useAuthStore.setState({
      isAuthenticated: true,
      isLoading: false,
      error: null,
      errorCode: null,
      user: {
        id: 'usr_superadmin_system',
        email: 'admin@elovira.dev',
        fullName: 'System SuperAdmin',
        tenantId: 'system',
        roles: ['role_superadmin'],
        roleDetails: [
          {
            id: 'role_superadmin',
            code: 'role_superadmin',
            name: 'SuperAdmin',
            isSystem: true,
          },
        ],
        permissions: ['*'],
        isSuperAdmin: true,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    });
  });

  it('resolves DB role names cleanly and suppresses internal role_* identifiers', () => {
    expect(
      getDisplayRoleNames({
        roles: ['role_clinic_manager'],
        roleDetails: [{ id: 'role_abc123', code: 'role_clinic_manager', name: 'Clinic Manager' }],
      }),
    ).toEqual(['Clinic Manager']);

    expect(
      formatUserRolesLabel({
        roles: ['role_doctor', 'role_billing_exec'],
        roleDetails: [
          { id: 'role_doctor', code: 'role_doctor', name: 'Doctor' },
          { id: 'role_billing_exec', code: 'role_billing_executive', name: 'Billing Executive' },
        ],
      }),
    ).toBe('Doctor, Billing Executive');

    // Never leaks raw technical IDs when metadata is missing or stale
    expect(getDisplayRoleNames({ roles: ['role_superadmin'] })).toEqual([]);
    expect(getPrimaryRoleLabel({ roles: ['role_superadmin'] }, 'Staff')).toBe('Staff');

    // Resolves against dynamically fetched database catalog when only IDs are present
    expect(
      resolveRoleTokensToNames(['role_org_admin', 'role_custom_7'], undefined, [
        { id: 'role_org_admin', code: 'role_org_admin', name: 'Admin' },
        { id: 'role_custom_7', code: 'role_billing_executive', name: 'Billing Executive' },
      ]),
    ).toEqual(['Admin', 'Billing Executive']);
  });

  it('renders SuperAdmin and custom dynamic role names in ProfileDropdown instead of role_superadmin', () => {
    const superHtml = withProviders(<ProfileDropdown />);
    expect(superHtml).toContain('System SuperAdmin');
    expect(superHtml).toContain('SuperAdmin');
    expect(superHtml).not.toContain('role_superadmin');

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        fullName: 'Maya Patel',
        roles: ['role_9f8e7d6c'],
        roleDetails: [
          {
            id: 'role_9f8e7d6c',
            code: 'role_clinic_manager',
            name: 'Clinic Manager',
            isSystem: false,
          },
        ],
        isSuperAdmin: false,
      },
    });

    const customHtml = withProviders(<ProfileDropdown />);
    expect(customHtml).toContain('Maya Patel');
    expect(customHtml).toContain('Clinic Manager');
    expect(customHtml).not.toContain('role_9f8e7d6c');
    expect(customHtml).not.toContain('role_clinic_manager');
  });

  it('renders updated DB role name when an administrator renames a role', () => {
    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        fullName: 'Arjun Mehta',
        roles: ['role_be01'],
        roleDetails: [
          { id: 'role_be01', code: 'role_billing_executive', name: 'Billing Executive', isSystem: false },
        ],
        isSuperAdmin: false,
      },
    });

    const beforeRename = withProviders(<ProfileDropdown />);
    expect(beforeRename).toContain('Billing Executive');

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        roleDetails: [
          { id: 'role_be01', code: 'role_billing_executive', name: 'Revenue Lead', isSystem: false },
        ],
      },
    });

    const afterRename = withProviders(<ProfileDropdown />);
    expect(afterRename).toContain('Revenue Lead');
    expect(afterRename).not.toContain('Billing Executive');
    expect(afterRename).not.toContain('role_billing_executive');
  });

  it('renders DB role names across LockScreen, ChatSidebar, MemberDashboardView, UsersTableView, and RolesTableView', () => {
    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        fullName: 'Elena Brooks',
        roles: ['role_cm01', 'role_be01'],
        roleDetails: [
          { id: 'role_cm01', code: 'role_clinic_manager', name: 'Clinic Manager', isSystem: false },
          { id: 'role_be01', code: 'role_billing_executive', name: 'Billing Executive', isSystem: false },
        ],
        isSuperAdmin: false,
      },
    });

    const lockHtml = withProviders(<LockScreen />);
    expect(lockHtml).toContain('Clinic Manager, Billing Executive');
    expect(lockHtml).not.toContain('role_cm01');

    const chatHtml = withProviders(
      <ChatSidebar
        users={[]}
        activeChat={null}
        onSelectUser={vi.fn()}
        searchKeyword=""
        onSearchChange={vi.fn()}
      />,
    );
    expect(chatHtml).toContain('Clinic Manager, Billing Executive');
    expect(chatHtml).not.toContain('role_cm01');

    const memberHtml = withProviders(<MemberDashboardView />);
    expect(memberHtml).toContain('Clinic Manager');
    expect(memberHtml).toContain('Billing Executive');
    expect(memberHtml).not.toContain('role_cm01');
    expect(memberHtml).not.toContain('role_be01');

    const usersHtml = withProviders(
      <UsersTableView
        users={[
          {
            id: 'usr_1',
            email: 'elena@elovira.dev',
            fullName: 'Elena Brooks',
            roles: ['role_cm01'],
            roleIds: ['role_cm01'],
            roleDetails: [
              { id: 'role_cm01', code: 'role_clinic_manager', name: 'Clinic Manager', isSystem: false },
            ],
            permissions: ['clinic:patients:read'],
            isActive: true,
            isSuperAdmin: false,
            tenantId: 'system',
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(usersHtml).toContain('Clinic Manager');
    expect(usersHtml).not.toContain('role_cm01');

    const rolesHtml = withProviders(
      <RolesTableView
        roles={[
          {
            id: 'role_superadmin',
            name: 'SuperAdmin',
            status: 'Active',
            isSystem: true,
            createdOn: '01 Jan 2026',
            permissions: ['*'],
          },
          {
            id: 'role_cm01',
            name: 'Clinic Manager',
            status: 'Active',
            isSystem: false,
            createdOn: '02 Jan 2026',
            permissions: ['clinic:patients:read'],
          },
        ]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(rolesHtml).toContain('SuperAdmin');
    expect(rolesHtml).toContain('System');
    expect(rolesHtml).toContain('Clinic Manager');
    expect(rolesHtml).toContain('Custom');
    expect(rolesHtml).not.toContain('role_superadmin');
    expect(rolesHtml).not.toContain('role_cm01');
  });

  it('renders authoritative DB roleNames on AccessPoliciesView cards and omits internal role_* IDs', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(SECURITY_KEYS.policies, {
      globalSettings: {
        tenantId: 'system',
        enforceAllowlist: false,
        blockUnknownDevices: false,
        requireMfaOnUntrustedDevice: false,
        preventAdminLockout: true,
        auditRetentionDays: 365,
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      rules: [
        {
          id: 'secpol_1',
          tenantId: 'system',
          name: 'Clinic Manager Network Rule',
          description: null,
          effect: 'allow',
          priority: 100,
          isEnabled: true,
          roles: ['role_org_admin', 'role_cm01'],
          roleNames: ['Admin', 'Clinic Manager'],
          departmentIds: [],
          branchIds: [],
          userIds: [],
          trustedNetworkIds: [],
          ipCidrs: ['10.0.0.0/16'],
          requireTrustedDevice: false,
          allowedDays: [],
          timezone: 'UTC',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });
    qc.setQueryData(SECURITY_KEYS.networks, []);
    qc.setQueryData(['roles'], [
      { id: 'role_org_admin', code: 'role_org_admin', name: 'Admin', isSystem: true, tenantId: 'system', permissions: [] },
      { id: 'role_cm01', code: 'role_clinic_manager', name: 'Clinic Manager', isSystem: false, tenantId: 'system', permissions: [] },
    ]);

    const polHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <AccessPoliciesView />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(polHtml).toContain('Admin, Clinic Manager');
    expect(polHtml).not.toContain('role_org_admin');
    expect(polHtml).not.toContain('role_cm01');
  });

  it('displays DB role names and suppresses raw role_* IDs across Contacts, Staffs, Workbench, and Audit Logs', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(['iam-audit-logs', 100], [
      {
        id: 'authlog_1',
        event_type: 'ROLE_UPDATED',
        target_type: 'ROLE',
        target_id: 'role_cm01',
        target_role_name: 'Clinic Manager',
        actor_email: 'admin@elovira.dev',
        reason: 'Updated branch operations lead',
        created_at: '2026-01-01T00:00:00.000Z',
      },
    ]);

    const contactsHtml = withProviders(
      <ContactTableView
        contacts={[
          {
            id: 'cnt_1',
            name: 'Maya Patel',
            email: 'maya@elovira.dev',
            phone: '+1 555 0100',
            role: 'role_cm01',
            status: 'Active',
          },
          {
            id: 'cnt_2',
            name: 'Dr. Smith',
            email: 'dr.smith@elovira.dev',
            phone: '+1 555 0101',
            role: 'Billing Executive',
            status: 'Active',
          },
        ]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(contactsHtml).toContain('maya@elovira.dev');
    expect(contactsHtml).toContain('+1 555 0100');
    expect(contactsHtml).toContain('Billing Executive');
    expect(contactsHtml).not.toContain('role_cm01');

    const contactModalHtml = withProviders(
      <AddContactModal
        isOpen
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        firstName=""
        setFirstName={vi.fn()}
        lastName=""
        setLastName={vi.fn()}
        contactEmail=""
        setContactEmail={vi.fn()}
        contactPhone=""
        setContactPhone={vi.fn()}
        role="Clinic Manager"
        setRole={vi.fn()}
        roleOptions={['Clinic Manager', 'Billing Executive']}
      />,
    );
    expect(contactModalHtml).toContain('Clinic Manager');

    const staffsHtml = withProviders(
      <StaffsTableView
        staffs={[
          {
            id: 'emp_1',
            staffId: 'EMP-101',
            name: 'Maya Patel',
            role: 'role_cm01',
            designation: 'Branch Lead',
            phone: '+1 555 0100',
            email: 'maya@elovira.dev',
            dob: '01/01/1990',
            gender: 'Female',
            bloodGroup: 'O+',
            joiningDate: '01 Jan 2026',
            staffType: 'Permanent',
            addressLine1: '100 Main St',
            country: 'USA',
            state: 'NY',
            city: 'New York',
            pincode: '10001',
            status: 'Available',
            salaryHistory: [],
          },
        ]}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(staffsHtml).toContain('Maya Patel');
    expect(staffsHtml).not.toContain('role_cm01');

    const auditHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <IamAuditLogsPanel />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(auditHtml).toContain('Clinic Manager');
    expect(auditHtml).not.toContain('role_cm01');

    const workbenchHtml = withProviders(
      <UserAccessWorkbenchModal
        open
        onOpenChange={vi.fn()}
        user={{
          id: 'usr_1',
          email: 'maya@elovira.dev',
          fullName: 'Maya Patel',
          roles: ['role_cm01'],
          roleDetails: [
            { id: 'role_cm01', code: 'role_clinic_manager', name: 'Clinic Manager', isSystem: false },
          ],
          permissions: ['clinic:patients:read'],
          isActive: true,
          isSuperAdmin: false,
          tenantId: 'system',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        }}
      />,
    );
    expect(workbenchHtml).toContain('Maya Patel');
    expect(workbenchHtml).toContain('Clinic Manager');
    expect(workbenchHtml).not.toContain('role_cm01');
  });
});
