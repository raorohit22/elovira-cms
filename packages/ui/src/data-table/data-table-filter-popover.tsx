/**
 * @file data-table-filter-popover.tsx
 * @description Advanced type-aware column filter popover component.
 *
 * Provides granular filtering controls per column, supporting relational operators
 * (text, number, date) and an Excel-style distinct value checklist.
 *
 * Architecture Notes:
 * - Uses Radix Popover primitive with accessible focus management (Rule 27).
 * - Strictly under 300 lines (Rule 22).
 * - Full type safety with zero any (Rule 19).
 */

import { useState, useMemo, useCallback } from 'react';
import { Filter, X, Check } from 'lucide-react';
import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../primitives/select';
import { useGridContext } from './grid-context';
import { cn } from '../lib/utils';

export interface DataTableFilterPopoverProps {
  columnId: string;
  title: string;
  filterType?: 'text' | 'number' | 'date';
  distinctValues?: string[];
}

export function DataTableFilterPopover({
  columnId,
  title,
  filterType = 'text',
  distinctValues = [],
}: DataTableFilterPopoverProps) {
  const { filterRules, setFilterRule } = useGridContext();
  const activeRule = filterRules[columnId];

  const [open, setOpen] = useState(false);
  const [operator, setOperator] = useState<string>(() => {
    if (activeRule) return activeRule.operator;
    if (filterType === 'number') return '=';
    if (filterType === 'date') return '=';
    return 'contains';
  });
  const [val, setVal] = useState<string>(() => (activeRule?.value ? String(activeRule.value) : ''));
  const [valTo, setValTo] = useState<string>(() =>
    activeRule?.valueTo ? String(activeRule.valueTo) : '',
  );
  const [searchDistinct, setSearchDistinct] = useState('');
  const [selectedDistinct, setSelectedDistinct] = useState<Set<string>>(() => {
    return activeRule?.selectedValues ? new Set(activeRule.selectedValues) : new Set();
  });

  const isFilterActive = Boolean(activeRule);

  const filteredDistinct = useMemo(() => {
    if (!searchDistinct) return distinctValues;
    const q = searchDistinct.toLowerCase();
    return distinctValues.filter((v) => v.toLowerCase().includes(q));
  }, [distinctValues, searchDistinct]);

  const toggleDistinct = useCallback((item: string) => {
    setSelectedDistinct((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  }, []);

  const selectAllDistinct = useCallback(() => {
    setSelectedDistinct(new Set(distinctValues));
  }, [distinctValues]);

  const clearDistinct = useCallback(() => {
    setSelectedDistinct(new Set());
  }, []);

  const handleApply = useCallback(() => {
    if (selectedDistinct.size > 0) {
      setFilterRule(columnId, {
        columnId,
        filterType,
        operator: 'in',
        selectedValues: selectedDistinct,
      });
    } else if (val || operator === 'blank' || operator === 'notBlank') {
      setFilterRule(columnId, {
        columnId,
        filterType,
        operator,
        value: val,
        valueTo: operator === 'between' ? valTo : undefined,
      });
    } else {
      setFilterRule(columnId, null);
    }
    setOpen(false);
  }, [columnId, filterType, operator, val, valTo, selectedDistinct, setFilterRule]);

  const handleClear = useCallback(() => {
    setFilterRule(columnId, null);
    setVal('');
    setValTo('');
    setSelectedDistinct(new Set());
    setOpen(false);
  }, [columnId, setFilterRule]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn(
            'h-6 w-6 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 relative transition-colors',
            isFilterActive && 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30',
          )}
          title={`Filter ${title}`}
        >
          <Filter className="h-3 w-3" />
          {isFilterActive && (
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-600 ring-1 ring-white dark:ring-slate-900" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[280px] p-3 shadow-lg border-slate-200 dark:border-slate-800"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Filter: {title}
            </span>
            {isFilterActive && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] text-rose-500 hover:underline flex items-center gap-0.5"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-medium text-slate-500">Condition</label>
            <Select value={operator} onValueChange={setOperator}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select operator" />
              </SelectTrigger>
              <SelectContent>
                {filterType === 'text' && (
                  <>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="notContains">Does not contain</SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="notEquals">Does not equal</SelectItem>
                    <SelectItem value="startsWith">Starts with</SelectItem>
                    <SelectItem value="endsWith">Ends with</SelectItem>
                    <SelectItem value="blank">Is blank</SelectItem>
                    <SelectItem value="notBlank">Is not blank</SelectItem>
                  </>
                )}
                {filterType === 'number' && (
                  <>
                    <SelectItem value="=">Equals (=)</SelectItem>
                    <SelectItem value="!=">Not equal (!=)</SelectItem>
                    <SelectItem value=">">Greater than (&gt;)</SelectItem>
                    <SelectItem value="<">Less than (&lt;)</SelectItem>
                    <SelectItem value=">=">Greater or equal (&gt;=)</SelectItem>
                    <SelectItem value="<=">Less or equal (&lt;=)</SelectItem>
                    <SelectItem value="between">Between</SelectItem>
                    <SelectItem value="blank">Is blank</SelectItem>
                    <SelectItem value="notBlank">Is not blank</SelectItem>
                  </>
                )}
                {filterType === 'date' && (
                  <>
                    <SelectItem value="=">On date</SelectItem>
                    <SelectItem value="!=">Not on date</SelectItem>
                    <SelectItem value="before">Before</SelectItem>
                    <SelectItem value="after">After</SelectItem>
                    <SelectItem value="between">Between</SelectItem>
                    <SelectItem value="blank">Is blank</SelectItem>
                    <SelectItem value="notBlank">Is not blank</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            {operator !== 'blank' && operator !== 'notBlank' && (
              <Input
                type={filterType === 'number' ? 'number' : filterType === 'date' ? 'date' : 'text'}
                placeholder="Value..."
                value={val}
                onChange={(e) => setVal(e.target.value)}
                className="h-8 text-xs"
              />
            )}

            {operator === 'between' && (
              <Input
                type={filterType === 'number' ? 'number' : filterType === 'date' ? 'date' : 'text'}
                placeholder="And value..."
                value={valTo}
                onChange={(e) => setValTo(e.target.value)}
                className="h-8 text-xs"
              />
            )}
          </div>

          {distinctValues.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Values ({distinctValues.length})</span>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={selectAllDistinct}
                    className="hover:underline text-blue-600"
                  >
                    All
                  </button>
                  <button type="button" onClick={clearDistinct} className="hover:underline">
                    None
                  </button>
                </div>
              </div>
              <Input
                placeholder="Search values..."
                value={searchDistinct}
                onChange={(e) => setSearchDistinct(e.target.value)}
                className="h-7 text-[11px]"
              />
              <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                {filteredDistinct.map((item) => {
                  const checked = selectedDistinct.has(item);
                  return (
                    <div
                      key={item}
                      onClick={() => toggleDistinct(item)}
                      className="flex items-center gap-2 px-1.5 py-1 text-xs rounded-sm hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer select-none"
                    >
                      <div
                        className={cn(
                          'w-3.5 h-3.5 rounded-xs border flex items-center justify-center transition-colors',
                          checked
                            ? 'bg-primary border-primary text-white'
                            : 'border-slate-300 dark:border-slate-600',
                        )}
                      >
                        {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="truncate flex-1">{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              className="h-7 text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleApply}
              className="h-7 text-xs bg-primary hover:bg-primary/90 text-white"
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
