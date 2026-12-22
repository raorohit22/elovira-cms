/**
 * @fileoverview Reusable Accessible Color Swatch Selector Primitive
 * @module features/settings/components/account/appearance/ColorSwatchPicker
 */

import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '@elovira/ui';
import { cn } from '@/lib/utils';

export interface SwatchOption<T extends string> {
  value: T;
  label: string;
  class: string;
}

interface ColorSwatchPickerProps<T extends string> {
  label: string;
  options: ReadonlyArray<SwatchOption<T>>;
  value: T;
  onChange: (next: T) => void;
  disabled?: boolean;
  sizeClass?: string;
}

export function ColorSwatchPicker<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  sizeClass = 'h-9 w-9',
}: ColorSwatchPickerProps<T>): React.ReactElement {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <Button
              key={opt.value}
              type="button"
              size="icon"
              variant="outline"
              role="radio"
              aria-checked={selected}
              aria-label={opt.label}
              title={opt.label}
              disabled={disabled}
              onClick={() => onChange(opt.value)}
              className={cn(
                sizeClass,
                'p-0 rounded-md transition-transform hover:scale-105',
                opt.class,
                selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'border-border',
              )}
            >
              {selected ? (
                <Check
                  className={cn(
                    'h-4 w-4 drop-shadow-xs',
                    ['light', 'white', 'sidebar2', 'topbar1', 'sidebar5', 'topbar4'].includes(opt.value)
                      ? 'text-slate-900'
                      : 'text-white',
                  )}
                />
              ) : null}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
