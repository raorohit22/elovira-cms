/**
 * @file EditHolidayModal.tsx
 * @description Centered Modal dialog for editing an existing holiday.
 * Replaces #edit_holiday in holidays.html.
 *
 * Implements:
 * - Pre-filled Title / Name input
 * - Pre-filled DatePicker with automatic day calculation
 * - Pre-filled Status selector
 * - Pre-filled Description textarea
 *
 * @module features/hrm/holidays/components/EditHolidayModal
 */

import React, { useMemo } from "react";
import { format, parse, isValid } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import type { Holiday, HolidayStatus } from "../types/holiday";

function parseHolidayDate(dateStr?: string): Date {
  if (!dateStr) return new Date();
  try {
    const parsed = parse(dateStr, "dd MMM yyyy", new Date());
    return isValid(parsed) ? parsed : new Date();
  } catch {
    return new Date();
  }
}

export interface EditHolidayModalProps {
  isOpen: boolean;
  holiday: Holiday | null;
  onClose: () => void;
  onSave: (updated: Holiday) => void;
}

export const EditHolidayModal: React.FC<EditHolidayModalProps> = ({
  isOpen,
  holiday,
  onClose,
  onSave,
}) => {
  const baseHoliday = useMemo(
    () => ({
      name: holiday?.name ?? "",
      date: parseHolidayDate(holiday?.date) as Date | undefined,
      status: (holiday?.status ?? "Active") as HolidayStatus,
      description: holiday?.description || "",
    }),
    [holiday],
  );
  const [form, setForm] = useServerDraft(baseHoliday, `${holiday?.id ?? ""}-${isOpen}`);
  const { name, date, status, description } = form;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holiday || !name.trim() || !date) return;

    onSave({
      ...holiday,
      name: name.trim(),
      date: format(date, "dd MMM yyyy"),
      day: format(date, "EEEE"),
      status,
      description: description.trim(),
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Holiday"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Holiday Title */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Holiday Title <span className="text-rose-500">*</span>
          </Label>
          <Input
            value={name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Date <span className="text-rose-500">*</span>
          </Label>
          <DatePicker
            date={date}
            setDate={(d) => setForm((p) => ({ ...p, date: d }))}
            placeholder="Pick holiday date"
            className="h-9 text-xs"
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </Label>
          <Select
            value={status}
            onValueChange={(val) => setForm((p) => ({ ...p, status: val as HolidayStatus }))}
          >
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active" className="text-xs">
                Active
              </SelectItem>
              <SelectItem value="Inactive" className="text-xs">
                Inactive
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </Label>
          <Textarea
            value={description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={3}
            className="text-xs resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
