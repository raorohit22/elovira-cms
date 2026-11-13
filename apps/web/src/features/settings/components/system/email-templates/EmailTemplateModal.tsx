/**
 * @file EmailTemplateModal.tsx
 * @description Modal for adding/editing email templates matching email-templates-settings.html.
 *
 * @module features/settings/components/system/email-templates/EmailTemplateModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { EmailTemplateItem } from "../../../types/settings";

interface EmailTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { templateName: string; status: "Active" | "Inactive" }, id?: string) => void;
  item: EmailTemplateItem | null;
}

export const EmailTemplateModal: React.FC<EmailTemplateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [templateName, setTemplateName] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTemplateName(item ? item.templateName : "");
      setContent(item ? "Template content..." : "");
      setTags(
        item
          ? "{Company Name}, {Customer Name}, {Clinic Name}, {User Email}, {Invoice ID}, {Date}, {Support Email}, {Phone Number}"
          : ""
      );
      setIsActive(item ? item.status === "Active" : true);
      setError("");
    }
  }, [isOpen, item]);

  /** Handle form submission with validation */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName.trim()) {
      setError("Template name is required");
      return;
    }
    onSave(
      { templateName: templateName.trim(), status: isActive ? "Active" : "Inactive" },
      item?.id
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Template" : "Add Template"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Template Name */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Template Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={templateName}
            onChange={(e) => {
              setTemplateName(e.target.value);
              if (error) setError("");
            }}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {/* Content textarea */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Content {!item && <span className="text-rose-500">*</span>}
          </Label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
        </div>

        {/* Tags - only on edit */}
        {item && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tags
            </Label>
            <Input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        {/* Status - only on edit */}
        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
        )}

        {/* Action buttons */}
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
            {item ? "Save Changes" : "Add Template"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
