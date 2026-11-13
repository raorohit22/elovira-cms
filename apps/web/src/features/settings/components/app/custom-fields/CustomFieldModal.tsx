/**
 * @file CustomFieldModal.tsx
 * @description Modal dialog for adding or editing dynamic custom fields matching custom-fields-settings.html.
 *
 * @module features/settings/components/app/custom-fields/CustomFieldModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CustomFieldItem } from "../../../types/settings";

interface CustomFieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      module: "Patient" | "Staff" | "Appointment" | "Billing";
      type: "Text" | "Number" | "Password" | "File" | "Select";
      label: string;
      defaultValue: string;
      isRequired: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: CustomFieldItem | null;
}

export const CustomFieldModal: React.FC<CustomFieldModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [module, setModule] = useState<"Patient" | "Staff" | "Appointment" | "Billing">("Patient");
  const [type, setType] = useState<"Text" | "Number" | "Password" | "File" | "Select">("Text");
  const [label, setLabel] = useState("");
  const [defaultValue, setDefaultValue] = useState("");
  const [isRequired, setIsRequired] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  // Populate or reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setModule(item ? item.module : "Patient");
      setType(item ? item.type : "Text");
      setLabel(item ? item.label : "");
      setDefaultValue(item ? item.defaultValue : "");
      setIsRequired(item ? item.isRequired : false);
      setIsActive(item ? item.status === "Active" : true);
      setError("");
    }
  }, [isOpen, item]);

  /** Form submit handler with validation */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setError("Field label is required");
      return;
    }

    onSave(
      {
        module,
        type,
        label: label.trim(),
        defaultValue: defaultValue.trim(),
        isRequired,
        status: isActive ? "Active" : "Inactive",
      },
      item?.id
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Custom Field" : "Add Custom Field"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Module Select */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Module <span className="text-rose-500">*</span>
          </Label>
          <Select value={module} onValueChange={(val: any) => setModule(val)}>
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue placeholder="Select Module" />
            </SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="Patient">Patient</SelectItem>
              <SelectItem value="Staff">Staff</SelectItem>
              <SelectItem value="Appointment">Appointment</SelectItem>
              <SelectItem value="Billing">Billing</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Input Type Select */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Input Type <span className="text-rose-500">*</span>
          </Label>
          <Select value={type} onValueChange={(val: any) => setType(val)}>
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue placeholder="Select Input Type" />
            </SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="Text">Text</SelectItem>
              <SelectItem value="Number">Number</SelectItem>
              <SelectItem value="Password">Password</SelectItem>
              <SelectItem value="File">File</SelectItem>
              <SelectItem value="Select">Select</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Field Label */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Label <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Preferred Language"
            className="h-9 text-xs rounded-xs"
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {/* Default Value */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Default Value
          </Label>
          <Input
            type="text"
            value={defaultValue}
            onChange={(e) => setDefaultValue(e.target.value)}
            placeholder="e.g. English"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        {/* Required Switch */}
        <div className="flex items-center justify-between pt-1">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Required
          </Label>
          <Switch checked={isRequired} onCheckedChange={setIsRequired} />
        </div>

        {/* Status Switch - Edit only */}
        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            {item ? "Save Changes" : "Add Custom Field"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
