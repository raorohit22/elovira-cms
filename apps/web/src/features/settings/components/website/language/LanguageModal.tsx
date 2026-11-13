/**
 * @file LanguageModal.tsx
 * @description Modal dialog for adding or editing system languages matching language-settings.html.
 *
 * @module features/settings/components/website/language/LanguageModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { LanguageItem } from "../../../types/settings";

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      name: string;
      code: string;
      isRtl: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: LanguageItem | null;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [isRtl, setIsRtl] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  // Populate or reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName(item ? item.name : "");
      setCode(item ? item.code : "");
      setIsRtl(item ? item.isRtl : false);
      setIsActive(item ? item.status === "Active" : true);
      setError("");
    }
  }, [isOpen, item]);

  /** Form submit handler with validation */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Language name is required");
      return;
    }
    if (!code.trim()) {
      setError("Language code is required");
      return;
    }

    onSave(
      {
        name: name.trim(),
        code: code.trim().toLowerCase(),
        isRtl,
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
      title={item ? "Edit Language" : "Add New Language"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Language Name */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Language Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. English, Arabic, Spanish"
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>

        {/* Language Code */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Language Code <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. en, ar, es"
            className="h-9 text-xs rounded-xs font-mono"
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {/* RTL Switch */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              RTL (Right to Left)
            </Label>
            <p className="text-[11px] text-slate-500">Enable for Arabic, Hebrew, Urdu</p>
          </div>
          <Switch checked={isRtl} onCheckedChange={setIsRtl} />
        </div>

        {/* Status Switch */}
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
            {item ? "Save Changes" : "Add Language"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
