/**
 * @fileoverview Tests for EnterpriseFilterBar, MasterDetailLayout & 3-tier PageWidth WorkspaceContainer
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { EnterpriseFilterBar } from '../EnterpriseFilterBar';
import { MasterDetailLayout } from '@/components/layout/MasterDetailLayout';
import { WorkspaceContainer } from '@/components/layout/WorkspaceContainer';
import { SortableDashboardWidgetCard } from '@/features/dashboard-command/components/SortableDashboardWidgetCard';

function renderWithRouter(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Enterprise UI Density & Space Components', () => {
  it('renders 3-tier PageWidthMode (standard 1160px, wide 1440px, full-width max-w-none)', () => {
    const std = renderWithRouter(
      <WorkspaceContainer isFullWidthWorkspace={false} pageWidthMode="standard" appTitle="Elovira" homePath="/">
        <div>Body</div>
      </WorkspaceContainer>,
    );
    expect(std).toContain('data-page-width="standard"');
    expect(std).toContain('max-w-[1160px] mx-auto');

    const wide = renderWithRouter(
      <WorkspaceContainer isFullWidthWorkspace={false} pageWidthMode="wide" appTitle="Elovira" homePath="/">
        <div>Body</div>
      </WorkspaceContainer>,
    );
    expect(wide).toContain('data-page-width="wide"');
    expect(wide).toContain('max-w-[1440px] mx-auto');

    const full = renderWithRouter(
      <WorkspaceContainer isFullWidthWorkspace={true} pageWidthMode="full-width" appTitle="Elovira" homePath="/">
        <div>Body</div>
      </WorkspaceContainer>,
    );
    expect(full).toContain('data-page-width="full-width"');
    expect(full).toContain('max-w-none');
  });

  it('renders EnterpriseFilterBar with collapsible toggle, active filter chips, and presets menu', () => {
    const html = renderWithRouter(
      <EnterpriseFilterBar
        moduleKey="clinic.patients"
        searchValue="Alice"
        onSearchChange={() => {}}
        advancedFilters={<div>Department Filter</div>}
        builtInPresets={[{ id: 'opd', name: 'OPD Today', values: { status: 'OPD' } }]}
        onRestoreFilterValues={() => {}}
        activeChips={[{ key: 'status', label: 'Status', valueLabel: 'Available', onRemove: () => {} }]}
        onClearAll={() => {}}
      />,
    );

    expect(html).toContain('data-slot="enterprise-filter-bar"');
    expect(html).toContain('Filters');
    expect(html).toContain('Presets');
    expect(html).toContain('Available');
    expect(html).toContain('Clear all');
    // Collapsed by default so vertical table space stays maximized
    expect(html).not.toContain('data-slot="enterprise-advanced-filters"');
  });

  it('renders MasterDetailLayout split inspector beside main workspace', () => {
    const html = renderWithRouter(
      <MasterDetailLayout
        master={<div>Patients Grid</div>}
        detail={<div>MRN Detail Inspector</div>}
        detailTitle="Patient Summary"
        detailOpen={true}
        onCloseDetail={() => {}}
      />,
    );
    expect(html).toContain('data-slot="master-detail-layout"');
    expect(html).toContain('data-split-open="true"');
    expect(html).toContain('Patients Grid');
    expect(html).toContain('MRN Detail Inspector');
  });

  it('supports widget collapse toggle in SortableDashboardWidgetCard', () => {
    const html = renderWithRouter(
      <SortableDashboardWidgetCard
        preference={{ widgetId: 'exec_kpis', order: 0, size: 'full', visible: true }}
        isCustomizing={false}
        onCycleSize={() => {}}
        onHideWidget={() => {}}
      >
        <div>KPI Telemetry</div>
      </SortableDashboardWidgetCard>,
    );
    expect(html).toContain('aria-label="Collapse Executive KPI Command Strip"');
    expect(html).toContain('KPI Telemetry');
  });
});
