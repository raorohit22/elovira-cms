/**
 * @file data-table-filter-modal.tsx
 * @description Advanced multi-rule column filtering dialog for enterprise data tables.
 *
 * Allows end users to construct targeted filtering rules specifying:
 * - Target column from all filterable table fields.
 * - Operator ("contains", "not_contains", "equals", "not_equals", "starts_with", "ends_with", "is_empty", "not_empty", "any_of").
 * - Filter value string.
 *
 * Architecture Notes:
 * - Employs Radix UI Dialog primitives with full keyboard escape and focus restoration.
 * - Synchronizes active rules with custom table columnFilters state upon submission.
 * - Displays an active filter badge indicator on the trigger button when filters are applied.
 * - Zero external table library dependencies.
 */

import { useState, useEffect } from 'react';
import { X, ListFilter } from 'lucide-react';

import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '../primitives/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../primitives/select';
import type { CustomTableInstance } from './custom-table-types';

export interface DataTableFilterModalProps<TData = any> {
  table: CustomTableInstance<TData>;
}

interface FilterRule {
  id: string;
  column: string;
  operator: string;
  value: string;
}

export function DataTableFilterModal<TData = any>({ table }: DataTableFilterModalProps<TData>) {
  const [open, setOpen] = useState(false);
  const [rules, setRules] = useState<FilterRule[]>([]);

  useEffect(() => {
    if (open) {
      const currentFilters = table.state.columnFilters;
      if (currentFilters.length > 0) {
        setRules([
          {
            id: String(Date.now()),
            column: currentFilters[0].id,
            operator: 'contains',
            value: String(currentFilters[0].value),
          },
        ]);
      } else {
        setRules([{ id: Date.now().toString(), column: '', operator: 'contains', value: '' }]);
      }
    }
  }, [open, table]);

  const columns = table.getAllColumns().filter((col) => col.getCanFilter());

  const clearRule = () => {
    setRules([{ id: Date.now().toString(), column: '', operator: 'contains', value: '' }]);
  };

  const updateRule = (id: string, field: keyof FilterRule, value: string) => {
    setRules(rules.map((rule) => (rule.id === id ? { ...rule, [field]: value } : rule)));
  };

  const applyFilters = () => {
    table.resetColumnFilters();

    rules.forEach((rule) => {
      if (rule.column && rule.value) {
        table.getColumn(rule.column)?.setFilterValue(rule.value);
      }
    });

    setOpen(false);
  };

  const clearFilters = () => {
    table.resetColumnFilters();
    clearRule();
    setOpen(false);
  };

  const hasActiveFilters = table.state.columnFilters.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          data-title="Filter"
        >
          <ListFilter className="h-4 w-4" />
          {hasActiveFilters && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl! border-slate-200 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Advanced Filters
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={clearRule}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
              >
                <X className="h-5 w-5" />
              </Button>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative min-w-0">
                  <label className="absolute -top-2 left-2 inline-block bg-background px-1 text-[11px] font-medium text-slate-500 z-10">
                    Column
                  </label>
                  <Select
                    value={rule.column}
                    onValueChange={(val: string) => updateRule(rule.id, 'column', val)}
                  >
                    <SelectTrigger className="w-full h-10 text-sm shadow-xs relative z-0 truncate">
                      <SelectValue placeholder="Select column" />
                    </SelectTrigger>
                    <SelectContent>
                      {columns.map((col) => (
                        <SelectItem key={col.id} value={col.id} className="text-sm cursor-pointer">
                          {typeof col.columnDef.header === 'string'
                            ? col.columnDef.header
                            : col.id.charAt(0).toUpperCase() + col.id.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="relative min-w-0">
                  <label className="absolute -top-2 left-2 inline-block bg-background px-1 text-[11px] font-medium text-blue-600 z-10">
                    Operator
                  </label>
                  <Select
                    value={rule.operator}
                    onValueChange={(val: string) => updateRule(rule.id, 'operator', val)}
                  >
                    <SelectTrigger className="w-full h-10 text-sm shadow-xs border-blue-600 text-blue-700 dark:text-blue-500 relative z-0 truncate">
                      <SelectValue placeholder="Operator" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contains" className="text-sm cursor-pointer">
                        contains
                      </SelectItem>
                      <SelectItem value="not_contains" className="text-sm cursor-pointer">
                        does not contain
                      </SelectItem>
                      <SelectItem value="equals" className="text-sm cursor-pointer">
                        equals
                      </SelectItem>
                      <SelectItem value="not_equals" className="text-sm cursor-pointer">
                        does not equal
                      </SelectItem>
                      <SelectItem value="starts_with" className="text-sm cursor-pointer">
                        starts with
                      </SelectItem>
                      <SelectItem value="ends_with" className="text-sm cursor-pointer">
                        ends with
                      </SelectItem>
                      <SelectItem value="is_empty" className="text-sm cursor-pointer">
                        is empty
                      </SelectItem>
                      <SelectItem value="not_empty" className="text-sm cursor-pointer">
                        is not empty
                      </SelectItem>
                      <SelectItem value="any_of" className="text-sm cursor-pointer">
                        is any of
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="relative min-w-0">
                  <label className="absolute -top-2 left-2 inline-block bg-background px-1 text-[11px] font-medium text-slate-500 z-10">
                    Value
                  </label>
                  <Input
                    className="w-full text-sm shadow-xs relative z-0"
                    placeholder="Filter value"
                    value={rule.value}
                    onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-slate-500 sm:mr-auto"
          >
            Clear all
          </Button>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={applyFilters}
            className="bg-primary hover:bg-primary/90 text-white shadow-xs"
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
