/**
 * @fileoverview Unit Tests for Frontend Enterprise Global Search & Command Center
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { renderHighlightedText } from '../utils/highlight-matches';
import {
  buildAuthorizedNavigationIndex,
  filterNavigationEntries,
} from '../utils/navigation-search-index';
import { HeaderSearchTrigger } from '../components/HeaderSearchTrigger';
import { SearchModeTabs } from '../components/SearchModeTabs';
import { SearchOperatorHints } from '../components/SearchOperatorHints';
import { buildContextualCommands } from '../utils/contextual-commands';
import { detectClientSearchIntent, filterCommandDefinitions, mergeOperatorToken } from '../utils/search-command.utils';
import { SearchCategoryTabs } from '../components/SearchCategoryTabs';
import { useGlobalSearchStore } from '@/store/global-search';
import type { PermissionSubject } from '@/lib/permissions';

const mockUsePermissions = vi.fn();

vi.mock('@/hooks/use-permissions', () => ({
  usePermissions: () => mockUsePermissions(),
}));

describe('Enterprise Global Search Frontend', () => {
  it('highlights matching query fragments safely without raw HTML injection', () => {
    const nodes = renderHighlightedText('Rahul <script> Sharma', ['rahul', '<script>']);
    const html = renderToStaticMarkup(<div>{nodes}</div>);
    expect(html).toContain('<mark');
    expect(html).toContain('Rahul');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('builds strictly permission-authorized navigation & quick action items', () => {
    const nurseUser: PermissionSubject = {
      roles: ['role_nurse'],
      permissions: ['clinic:vitals:read', 'clinic:patients:read', 'clinic:queue:read'],
      isSuperAdmin: false,
    };

    const index = buildAuthorizedNavigationIndex(nurseUser);
    const allItems = [...index.quickActions, ...index.routes];

    expect(allItems.some((i) => i.path === '/security/ip-access-control')).toBe(false);
    expect(allItems.some((i) => i.path === '/invoices/add-invoice')).toBe(false);
    expect(allItems.some((i) => i.path === '/clinic/patients')).toBe(true);
    expect(allItems.some((i) => i.path === '/appearance-settings')).toBe(true);

    const hits = filterNavigationEntries(allItems, 'patients', 'all', 5);
    expect(hits.some((h) => h.path === '/clinic/patients')).toBe(true);
  });

  it('renders prominent topbar search trigger and manages command store cleanly', () => {
    useGlobalSearchStore.setState({ isOpen: false, queryText: '' });
    mockUsePermissions.mockReturnValue({
      user: { roles: ['role_superadmin'], permissions: ['*'], isSuperAdmin: true },
      hasPermission: () => true,
      hasAnyPermission: () => true,
    });

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <HeaderSearchTrigger />
      </MemoryRouter>,
    );

    expect(html).toContain('data-testid="header-global-search-trigger"');
    expect(html).toContain('Search patients, appointments, invoices, records...');

    useGlobalSearchStore.getState().openSearch('PAT-10245');
    expect(useGlobalSearchStore.getState().isOpen).toBe(true);
    expect(useGlobalSearchStore.getState().queryText).toBe('PAT-10245');

    useGlobalSearchStore.getState().toggleSearch();
    expect(useGlobalSearchStore.getState().isOpen).toBe(false);
  });

  it('hides unauthorized search category tabs cleanly for restricted roles', () => {
    mockUsePermissions.mockReturnValue({
      hasAnyPermission: (perms: string[]) =>
        perms.some((p) => p === 'clinic:patients:read' || p === 'clinic:encounters:read'),
    });

    const html = renderToStaticMarkup(
      <SearchCategoryTabs
        activeCategory="all"
        counts={{
          all: 5,
          patients: 3,
          appointments: 0,
          clinical: 2,
          staff: 0,
          finance: 0,
          administration: 0,
          other: 0,
        }}
        hasQueryOrFilters
        onSelectCategory={() => {}}
      />,
    );

    expect(html).toContain('All');
    expect(html).toContain('Patients');
    expect(html).toContain('Clinical');
    expect(html).not.toContain('>Finance<');
    expect(html).not.toContain('>Administration<');
  });

  it('merges partial operator prefixes and filter values deterministically', () => {
    expect(mergeOperatorToken('rahul sta', 'status:')).toBe('rahul status:');
    expect(mergeOperatorToken('status:act', 'status:active')).toBe('status:active ');
    expect(mergeOperatorToken('', 'patient:')).toBe('patient:');
  });

  it('renders human-readable labels for operator filter chips instead of raw database codes', () => {
    const html = renderToStaticMarkup(
      <SearchOperatorHints
        suggestions={[
          {
            id: 'op_branch_1',
            kind: 'filter_value',
            label: 'Main Clinic',
            token: 'branch:"Main Clinic"',
            description: 'Clinic branch: Main Clinic',
          },
          {
            id: 'op_status_1',
            kind: 'filter_value',
            label: 'Checked In',
            token: 'status:checked_in',
            description: 'Status: Checked In',
          },
        ]}
        onApplyToken={() => {}}
      />,
    );

    expect(html).toContain('Main Clinic');
    expect(html).toContain('Checked In');
    expect(html).not.toContain('branch:"Main Clinic"');
    expect(html).not.toContain('status:checked_in');
  });

  it('classifies search intents, filters commands, builds contextual patient commands, and renders mode tabs', () => {
    expect(detectClientSearchIntent('MRN-2026-00105')).toBe('id_lookup');
    expect(detectClientSearchIntent('create appointment')).toBe('command');
    expect(detectClientSearchIntent('Rahul Sharma')).toBe('search');

    const contextual = buildContextualCommands(
      '/clinic/patients/patient-details',
      '?id=pat_1',
      { roles: ['role_doctor'], permissions: ['clinic:appointments:write', 'clinic:prescriptions:read'], isSuperAdmin: false },
    );
    expect(contextual.some((c) => c.actionKey === 'ctx.patient.book_appointment')).toBe(true);
    expect(contextual.some((c) => c.actionKey === 'ctx.patient.invoices')).toBe(false);

    const matched = filterCommandDefinitions(contextual, 'appointment', 'all', 5);
    expect(matched).toHaveLength(1);

    const tabsHtml = renderToStaticMarkup(
      <SearchModeTabs mode="all" detectedIntent="id_lookup" hasQuery onChangeMode={() => {}} />,
    );
    expect(tabsHtml).toContain('ID Lookup');
    expect(tabsHtml).toContain('ID Match Detected');
  });
});
