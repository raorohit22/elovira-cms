/**
 * @fileoverview Reusable Live Select Dropdown Backed by Enterprise Master Lookup / Domain APIs
 * @module features/masters/components/DependentMasterSelect
 */

import { useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@elovira/ui';
import { useMasterLookup } from '@/lib/hooks/use-masters';

export interface MasterSelectOption {
  value: string;
  label: string;
}

export interface DependentMasterSelectProps {
  tableKey: string;
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  parentCode?: string;
  valueMode?: 'code' | 'label';
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function DependentMasterSelect({
  tableKey,
  value = '',
  onValueChange,
  placeholder = 'Select option...',
  parentCode,
  valueMode = 'label',
  disabled = false,
  className,
  id,
}: DependentMasterSelectProps) {
  const { data: items = [], isLoading } = useMasterLookup(tableKey, {
    activeOnly: true,
    parentCode,
  });

  const options = useMemo<MasterSelectOption[]>(() => {
    const mapped = items.map((item) => ({
      value: valueMode === 'code' ? item.code : item.label,
      label: item.label,
    }));
    const trimmed = value.trim();
    if (trimmed && !mapped.some((o) => o.value === trimmed || o.value.toLowerCase() === trimmed.toLowerCase())) {
      mapped.unshift({ value: trimmed, label: trimmed });
    }
    return mapped;
  }, [items, value, valueMode]);

  return (
    <Select disabled={disabled || isLoading} value={value} onValueChange={onValueChange}>
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder={isLoading ? 'Loading...' : placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
