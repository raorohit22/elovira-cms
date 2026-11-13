/**
 * @file AddHolidayModal.tsx
 * @description Centered Modal dialog for creating a new institutional holiday.
 * Replaces #add_holiday in holidays.html.
 *
 * Implements:
 * - Holiday Title / Name input with validation
 * - DatePicker for Holiday Date
 * - Description textarea
 * - Status selector (Active / Inactive)
 *
 * @module features/hrm/holidays/components/AddHolidayModal
 */

import React, { useState } from "react";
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
import type { HolidayFormData, HolidayStatus } from "../types/holiday";

export interface AddHolidayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: HolidayFormData) => void;
}

export const AddHolidayModal: React.FC<AddHolidayModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [status, setStatus] = useState<HolidayStatus>("Active");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setDate(new Date());
    setStatus("Active");
    setDescription("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;

    onAdd({
      name: name.trim(),
      date,
      description: description.trim(),
      status,
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Add Holiday"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Holiday Title / Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Holiday Title <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. World Health Day"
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
            placeholder="Add relevant notes or holiday observance details..."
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add Holiday
          </Button>
        </div>
      </form>
    </Modal>
  );
};
