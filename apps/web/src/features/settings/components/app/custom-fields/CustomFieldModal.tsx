/**
 * @file CustomFieldModal.tsx
 * @description Modal dialog for authoring or updating Customization Studio entity attributes.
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

export type StudioFieldType = "text" | "number" | "boolean" | "date" | "select" | "json";

export interface StudioCustomFieldItem {
  id: string;
  entityType: string;
  fieldName: string;
  label: string;
  fieldType: StudioFieldType;
  isRequired: boolean;
  options?: string[];
  validationRegex?: string;
  defaultValue?: unknown;
  status?: string;
}

interface CustomFieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      entityType: string;
      fieldName: string;
      label: string;
      fieldType: StudioFieldType;
      isRequired: boolean;
      options?: string[];
      validationRegex?: string;
      defaultValue?: unknown;
      status: "Active" | "Inactive";
    },
    id?: string,
  ) => void;
  item: StudioCustomFieldItem | null;
}

function toCamelCaseKey(label: string): string {
  const words = label
    .trim()
    .replace(/[^a-zA-Z0-9\s_]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "";
  return words
    .map((w, idx) => (idx === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join("");
}

export const CustomFieldModal: React.FC<CustomFieldModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [entityType, setEntityType] = useState("Patient");
  const [fieldType, setFieldType] = useState<StudioFieldType>("text");
  const [label, setLabel] = useState("");
  const [fieldName, setFieldName] = useState("");
  const [optionsCsv, setOptionsCsv] = useState("");
  const [validationRegex, setValidationRegex] = useState("");
  const [defaultValue, setDefaultValue] = useState("");
  const [isRequired, setIsRequired] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setEntityType(item?.entityType || "Patient");
      setFieldType(item?.fieldType || "text");
      setLabel(item?.label || "");
      setFieldName(item?.fieldName || "");
      setOptionsCsv((item?.options || []).join(", "));
      setValidationRegex(item?.validationRegex || "");
      setDefaultValue(item?.defaultValue !== undefined ? String(item.defaultValue) : "");
      setIsRequired(Boolean(item?.isRequired));
      setIsActive((item?.status || "Active") === "Active");
      setError("");
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setError("Field label is required.");
      return;
    }
    const key = fieldName.trim() || toCamelCaseKey(label);
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) {
      setError("Technical field key must start with a letter (letters, digits, underscore).");
      return;
    }
    const parsedOptions =
      fieldType === "select"
        ? optionsCsv
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        : undefined;
    if (fieldType === "select" && (!parsedOptions || parsedOptions.length === 0)) {
      setError("Select fields require comma-separated options.");
      return;
    }

    onSave(
      {
        entityType,
        fieldName: key,
        label: label.trim(),
        fieldType,
        isRequired,
        options: parsedOptions,
        validationRegex: validationRegex.trim() || undefined,
        defaultValue: defaultValue.trim() || undefined,
        status: isActive ? "Active" : "Inactive",
      },
      item?.id,
    );
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item ? "Edit Custom Field" : "Add Custom Field"} className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Target Entity</Label>
            <Select value={entityType} onValueChange={setEntityType}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Patient">Patient</SelectItem>
                <SelectItem value="Encounter">Encounter</SelectItem>
                <SelectItem value="Appointment">Appointment</SelectItem>
                <SelectItem value="Staff">Staff</SelectItem>
                <SelectItem value="Billing">Billing</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Field Type</Label>
            <Select value={fieldType} onValueChange={(v) => setFieldType(v as StudioFieldType)}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="text">Text</SelectItem>
                <SelectItem value="number">Number</SelectItem>
                <SelectItem value="boolean">Boolean</SelectItem>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="select">Select</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold">Display Label *</Label>
          <Input
            value={label}
            onChange={(e) => {
              const val = e.target.value;
              setLabel(val);
              if (!item) setFieldName(toCamelCaseKey(val));
              if (error) setError("");
            }}
            placeholder="e.g. Insurance Policy Number"
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold">Technical Key *</Label>
          <Input
            value={fieldName}
            disabled={Boolean(item)}
            onChange={(e) => setFieldName(e.target.value)}
            placeholder="insurancePolicyNumber"
            className="h-9 text-xs rounded-xs font-mono"
          />
        </div>

        {fieldType === "select" && (
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Dropdown Options (comma-separated) *</Label>
            <Input
              value={optionsCsv}
              onChange={(e) => setOptionsCsv(e.target.value)}
              placeholder="PPO, HMO, Medicare"
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Default Value</Label>
            <Input value={defaultValue} onChange={(e) => setDefaultValue(e.target.value)} className="h-9 text-xs rounded-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Regex Rule (optional)</Label>
            <Input value={validationRegex} onChange={(e) => setValidationRegex(e.target.value)} placeholder="^[A-Z]{2}-\d{4}$" className="h-9 text-xs rounded-xs font-mono" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Label className="text-xs font-semibold">Required Attribute</Label>
          <Switch checked={isRequired} onCheckedChange={setIsRequired} />
        </div>

        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs font-semibold">Active</Label>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        )}

        {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" className="bg-primary text-white">
            {item ? "Save Changes" : "Create Field"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
