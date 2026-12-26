/**
 * @fileoverview Reusable Schema-Driven Create / Edit / View Modal for Master Entities
 * @module features/masters/components/MasterRecordFormModal
 */

import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from '@elovira/ui';

export type MasterFieldKind = 'text' | 'number' | 'textarea' | 'select' | 'switch' | 'date';

export interface MasterFieldSelectOption {
  value: string;
  label: string;
}

export interface MasterFieldSchema {
  name: string;
  label: string;
  kind: MasterFieldKind;
  required?: boolean;
  placeholder?: string;
  options?: readonly MasterFieldSelectOption[];
  disableOnEdit?: boolean;
  uppercase?: boolean;
  defaultValue?: string | number | boolean;
  min?: number;
  max?: number;
  step?: string;
  colSpan?: 1 | 2;
}

export interface MasterRecordFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit' | 'view';
  title: string;
  description?: string;
  fields: readonly MasterFieldSchema[];
  initialValues?: Record<string, unknown> | null;
  isSubmitting?: boolean;
  onSubmit: (values: Record<string, unknown>) => Promise<void> | void;
}

function buildInitialState(
  fields: readonly MasterFieldSchema[],
  initialValues?: Record<string, unknown> | null,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = initialValues?.[field.name];
    if (raw !== undefined && raw !== null) {
      out[field.name] = raw;
    } else if (field.defaultValue !== undefined) {
      out[field.name] = field.defaultValue;
    } else if (field.kind === 'switch') {
      out[field.name] = false;
    } else {
      out[field.name] = '';
    }
  }
  return out;
}

function MasterRecordFormInner({
  mode,
  fields,
  initialValues,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: Omit<MasterRecordFormModalProps, 'open' | 'title' | 'description'>) {
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    buildInitialState(fields, initialValues),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setFieldValue = (name: string, val: unknown, uppercase?: boolean) => {
    const nextVal = uppercase && typeof val === 'string' ? val.toUpperCase() : val;
    setValues((prev) => ({ ...prev, [name]: nextVal }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  };

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (mode === 'view') {
      onOpenChange(false);
      return;
    }
    const nextErrors: Record<string, string> = {};
    const sanitized: Record<string, unknown> = {};

    for (const field of fields) {
      const raw = values[field.name];
      if (field.kind === 'number') {
        const str = String(raw ?? '').trim();
        if (field.required && str === '') {
          nextErrors[field.name] = `${field.label} is required`;
          continue;
        }
        if (str !== '') {
          const parsed = Number(str);
          if (Number.isNaN(parsed)) {
            nextErrors[field.name] = `${field.label} must be numeric`;
            continue;
          }
          sanitized[field.name] = parsed;
        } else {
          sanitized[field.name] = null;
        }
      } else if (field.kind === 'switch') {
        sanitized[field.name] = Boolean(raw);
      } else {
        const text = String(raw ?? '').trim();
        if (field.required && !text) {
          nextErrors[field.name] = `${field.label} is required`;
          continue;
        }
        sanitized[field.name] = field.uppercase ? text.toUpperCase() : text;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    await onSubmit(sanitized);
  };

  const isReadOnly = mode === 'view';

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {fields.map((field) => {
          const disabled = isReadOnly || (mode === 'edit' && Boolean(field.disableOnEdit));
          const val = values[field.name];
          const errMsg = errors[field.name];
          const spanClass = field.colSpan === 1 ? 'sm:col-span-1' : 'sm:col-span-2';

          if (field.kind === 'switch') {
            return (
              <div
                key={field.name}
                className={`${spanClass} flex items-center justify-between rounded-md border px-3 py-2`}
              >
                <Label htmlFor={`fld-${field.name}`} className="text-xs font-medium">
                  {field.label}
                </Label>
                <Switch
                  id={`fld-${field.name}`}
                  disabled={disabled}
                  checked={Boolean(val)}
                  onCheckedChange={(checked) => setFieldValue(field.name, checked)}
                />
              </div>
            );
          }

          return (
            <div key={field.name} className={`${spanClass} space-y-1.5`}>
              <Label htmlFor={`fld-${field.name}`} className="text-xs font-medium">
                {field.label}
                {field.required && <span className="text-destructive ml-0.5">*</span>}
              </Label>

              {field.kind === 'select' ? (
                <Select
                  disabled={disabled}
                  value={String(val ?? '')}
                  onValueChange={(next) => setFieldValue(field.name, next)}
                >
                  <SelectTrigger id={`fld-${field.name}`} className="h-9 text-xs">
                    <SelectValue placeholder={field.placeholder || `Select ${field.label}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options || []).map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.kind === 'textarea' ? (
                <Textarea
                  id={`fld-${field.name}`}
                  rows={3}
                  disabled={disabled}
                  value={String(val ?? '')}
                  placeholder={field.placeholder}
                  onChange={(e) => setFieldValue(field.name, e.target.value)}
                  className="text-xs"
                />
              ) : (
                <Input
                  id={`fld-${field.name}`}
                  type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'}
                  disabled={disabled}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={String(val ?? '')}
                  placeholder={field.placeholder}
                  onChange={(e) => setFieldValue(field.name, e.target.value, field.uppercase)}
                  className="h-9 text-xs"
                />
              )}

              {errMsg && <p className="text-[11px] font-medium text-destructive">{errMsg}</p>}
            </div>
          );
        })}
      </div>

      <DialogFooter className="gap-2 pt-2 border-t">
        <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
          {isReadOnly ? 'Close' : 'Cancel'}
        </Button>
        {!isReadOnly && (
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Record'}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}

export function MasterRecordFormModal({
  open,
  onOpenChange,
  mode,
  title,
  description,
  fields,
  initialValues,
  isSubmitting = false,
  onSubmit,
}: MasterRecordFormModalProps) {
  const formKey = `${mode}-${String(initialValues?.id || initialValues?.code || initialValues?.uomCode || 'new')}`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          {description && <DialogDescription className="text-xs">{description}</DialogDescription>}
        </DialogHeader>

        {open ? (
          <MasterRecordFormInner
            key={formKey}
            mode={mode}
            fields={fields}
            initialValues={initialValues}
            isSubmitting={isSubmitting}
            onOpenChange={onOpenChange}
            onSubmit={onSubmit}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
