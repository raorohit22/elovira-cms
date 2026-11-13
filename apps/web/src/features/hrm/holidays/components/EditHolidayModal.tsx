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

import React, { useEffect, useState } from "react";
import { format, parse, isValid } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Holiday, HolidayStatus } from "../types/holiday";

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
  const [name, setName] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [status, setStatus] = useState<HolidayStatus>("Active");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (holiday) {
      setName(holiday.name);
      try {
        const parsed = parse(holiday.date, "dd MMM yyyy", new Date());
        setDate(isValid(parsed) ? parsed : new Date());
      } catch {
        setDate(new Date());
      }
      setStatus(holiday.status);
      setDescription(holiday.description || "");
    }
  }, [holiday]);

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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Holiday Title <span className="text-rose-500">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Date <span className="text-rose-500">*</span>
          </label>
          <DatePicker
            date={date}
            setDate={setDate}
            placeholder="Pick holiday date"
            className="h-9 text-xs"
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as HolidayStatus)}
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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
