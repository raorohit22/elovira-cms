/**
 * @fileoverview Visual Advanced Search Filters & Removable Active Filter Chips
 * @module features/global-search/components/SearchAdvancedFiltersBar
 */

import { X } from 'lucide-react';
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import {
  ENTITY_TYPE_LABELS,
  type GlobalSearchEntityType,
  type SearchDateRangePreset,
} from '../types/global-search.types';
import type { GlobalSearchFiltersState } from '../hooks/useGlobalSearchQuery';

interface BranchOption {
  id: string;
  name: string;
  code: string;
}

interface SearchAdvancedFiltersBarProps {
  filters: GlobalSearchFiltersState;
  branches: readonly BranchOption[];
  isExpanded: boolean;
  onChangeFilters: (next: GlobalSearchFiltersState) => void;
  onClearAllFilters: () => void;
}

const STATUS_OPTIONS: readonly { value: string; label: string }[] = [
  { value: '__all__', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'CHECKED_IN', label: 'Checked In' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PAID', label: 'Paid' },
  { value: 'UNPAID', label: 'Unpaid' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const ENTITY_FILTER_OPTIONS: ReadonlyArray<{
  value: GlobalSearchEntityType;
  label: string;
  perm: string;
}> = [
  { value: 'patient', label: 'Patients', perm: 'clinic:patients:read' },
  { value: 'appointment', label: 'Appointments', perm: 'clinic:appointments:read' },
  { value: 'diagnosis', label: 'Diagnoses', perm: 'clinic:encounters:read' },
  { value: 'vital', label: 'Vitals', perm: 'clinic:vitals:read' },
  { value: 'allergy', label: 'Allergies', perm: 'clinic:patients:read' },
  { value: 'prescription', label: 'Prescriptions', perm: 'clinic:prescriptions:read' },
  { value: 'lab_order', label: 'Lab Orders', perm: 'clinic:lab:read' },
  { value: 'medicine', label: 'Medicines', perm: 'clinic:pharmacy:read' },
  { value: 'practitioner', label: 'Doctors', perm: 'clinic:practitioners:read' },
  { value: 'staff', label: 'Staff', perm: 'clinic:staff:read' },
  { value: 'invoice', label: 'Invoices', perm: 'clinic:invoices:read' },
  { value: 'transaction', label: 'Transactions', perm: 'clinic:finance:read' },
  { value: 'user', label: 'Users', perm: 'users:read' },
  { value: 'team', label: 'Teams', perm: 'teams:read' },
];

/** Visual filter bar + removable filter chips for narrowing search results without syntax memorization. */
export function SearchAdvancedFiltersBar({
  filters,
  branches,
  isExpanded,
  onChangeFilters,
  onClearAllFilters,
}: SearchAdvancedFiltersBarProps) {
  const { hasPermission } = usePermissions();
  const visibleEntityOptions = ENTITY_FILTER_OPTIONS.filter((o) => hasPermission(o.perm));

  const hasChips =
    filters.entityTypes.length > 0 ||
    filters.statuses.length > 0 ||
    Boolean(filters.branchId) ||
    filters.dateRange !== 'all';

  return (
    <>
      {isExpanded && (
        <div className="grid grid-cols-1 gap-2 border-b border-border/70 bg-muted/20 px-3 py-2 sm:grid-cols-4">
          <Select
            value={filters.entityTypes[0] || '__all__'}
            onValueChange={(v) =>
              onChangeFilters({
                ...filters,
                entityTypes: v === '__all__' ? [] : [v as GlobalSearchEntityType],
              })
            }
          >
            <SelectTrigger size="sm" aria-label="Filter by record type" className="h-8 text-xs">
              <SelectValue placeholder="Record Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__" className="text-xs">All Record Types</SelectItem>
              {visibleEntityOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-xs">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.statuses[0] || '__all__'}
            onValueChange={(v) =>
              onChangeFilters({
                ...filters,
                statuses: v === '__all__' ? [] : [v],
              })
            }
          >
            <SelectTrigger size="sm" aria-label="Filter by status" className="h-8 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-xs">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.dateRange}
            onValueChange={(v) =>
              onChangeFilters({ ...filters, dateRange: v as SearchDateRangePreset })
            }
          >
            <SelectTrigger size="sm" aria-label="Filter by date range" className="h-8 text-xs">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Any Time</SelectItem>
              <SelectItem value="today" className="text-xs">Today</SelectItem>
              <SelectItem value="week" className="text-xs">Last 7 Days</SelectItem>
              <SelectItem value="month" className="text-xs">This Month</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.branchId || '__all__'}
            onValueChange={(v) =>
              onChangeFilters({ ...filters, branchId: v === '__all__' ? '' : v })
            }
          >
            <SelectTrigger size="sm" aria-label="Filter by clinic branch" className="h-8 text-xs">
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__" className="text-xs">All Authorized Branches</SelectItem>
              {branches.map((br) => (
                <SelectItem key={br.id} value={br.id} className="text-xs">
                  {br.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {hasChips && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-background px-3 py-1.5">
          <span className="text-[11px] text-muted-foreground">Active filters:</span>
          {filters.entityTypes.map((et) => (
            <Badge key={et} variant="secondary" className="gap-1 text-[11px] font-normal">
              Type: {ENTITY_TYPE_LABELS[et] || et}
              <button
                type="button"
                aria-label={`Remove ${et} filter`}
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    entityTypes: filters.entityTypes.filter((item) => item !== et),
                  })
                }
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {filters.statuses.map((st) => (
            <Badge key={st} variant="secondary" className="gap-1 text-[11px] font-normal">
              Status: {st}
              <button
                type="button"
                aria-label={`Remove ${st} status filter`}
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    statuses: filters.statuses.filter((item) => item !== st),
                  })
                }
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {filters.dateRange !== 'all' && (
            <Badge variant="secondary" className="gap-1 text-[11px] font-normal">
              Date: {filters.dateRange}
              <button
                type="button"
                aria-label="Remove date filter"
                onClick={() => onChangeFilters({ ...filters, dateRange: 'all' })}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {filters.branchId && (
            <Badge variant="secondary" className="gap-1 text-[11px] font-normal">
              Branch: {branches.find((b) => b.id === filters.branchId)?.name || filters.branchId}
              <button
                type="button"
                aria-label="Remove branch filter"
                onClick={() => onChangeFilters({ ...filters, branchId: '' })}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-5 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            onClick={onClearAllFilters}
          >
            Clear all
          </Button>
        </div>
      )}
    </>
  );
}
