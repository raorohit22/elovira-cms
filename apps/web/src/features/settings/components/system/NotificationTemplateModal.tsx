/**
 * @file NotificationTemplateModal.tsx
 * @description Shared modal for creating or editing Email & SMS templates persisted via `/notifications/templates`.
 *
 * @module features/settings/components/system/NotificationTemplateModal
 */

import React, { useEffect, useState } from "react";
import { Button, Input, Label, Modal, Switch } from "@elovira/ui";

export interface NotificationTemplateFormData {
  name: string;
  subjectTemplate?: string;
  bodyTemplate: string;
  variables: string[];
  isActive: boolean;
}

export interface NotificationTemplateRow {
  id: string;
  name: string;
  channel: "email" | "sms";
  subjectTemplate?: string;
  bodyTemplate: string;
  variables: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface NotificationTemplateModalProps {
  isOpen: boolean;
  channel: "email" | "sms";
  item: NotificationTemplateRow | null;
  onClose: () => void;
  onSave: (data: NotificationTemplateFormData, id?: string) => void;
}

export const NotificationTemplateModal: React.FC<NotificationTemplateModalProps> = ({
  isOpen,
  channel,
  item,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [subjectTemplate, setSubjectTemplate] = useState("");
  const [bodyTemplate, setBodyTemplate] = useState("");
  const [variablesText, setVariablesText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(item?.name ?? "");
      setSubjectTemplate(item?.subjectTemplate ?? "");
      setBodyTemplate(item?.bodyTemplate ?? "");
      setVariablesText((item?.variables ?? []).join(", "));
      setIsActive(item?.isActive !== false);
      setError("");
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !bodyTemplate.trim()) {
      setError("Template name and message body are required");
      return;
    }
    const variables = variablesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    onSave(
      {
        name: name.trim(),
        subjectTemplate: channel === "email" ? subjectTemplate.trim() || name.trim() : undefined,
        bodyTemplate: bodyTemplate.trim(),
        variables,
        isActive,
      },
      item?.id,
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? `Edit ${channel.toUpperCase()} Template` : `New ${channel.toUpperCase()} Template`}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Template Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>

        {channel === "email" && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Subject Line</Label>
            <Input
              type="text"
              value={subjectTemplate}
              onChange={(e) => setSubjectTemplate(e.target.value)}
              placeholder="e.g. Appointment Confirmed — {{date}}"
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Template Body <span className="text-rose-500">*</span>
          </Label>
          <textarea
            value={bodyTemplate}
            onChange={(e) => {
              setBodyTemplate(e.target.value);
              if (error) setError("");
            }}
            rows={4}
            placeholder="Use {{patientName}}, {{date}}, {{doctorName}}..."
            className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Variables (comma-separated)</Label>
          <Input
            type="text"
            value={variablesText}
            onChange={(e) => setVariablesText(e.target.value)}
            placeholder="patientName, doctorName, date"
            className="h-9 text-xs rounded-xs font-mono"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Status</Label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">{isActive ? "Active" : "Inactive"}</span>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8 px-4 rounded-sm">
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-xs h-8 px-4 rounded-sm bg-primary text-white font-medium">
            {item ? "Save Changes" : "Add Template"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
