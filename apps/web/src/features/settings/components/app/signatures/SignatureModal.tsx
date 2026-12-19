/**
 * @file SignatureModal.tsx
 * @description Modal dialog for adding or editing authorized signatures matching signatures-settings.html.
 *
 * @module features/settings/components/app/signatures/SignatureModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Label,
  Switch,
} from "@elovira/ui";
import type { SignatureItem } from "../../../types/settings";

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      name: string;
      image: string;
      isDefault: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: SignatureItem | null;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={item ? "Edit Signature" : "Add Signature"}
    className="max-w-md"
  >
    {isOpen ? (
      <SignatureForm
        key={item?.id ?? "new"}
        onClose={onClose}
        onSave={onSave}
        item={item}
      />
    ) : null}
  </Modal>
);

const SignatureForm: React.FC<Omit<SignatureModalProps, "isOpen">> = ({
  onClose,
  onSave,
  item,
}) => {
  const [name, setName] = useState(item ? item.name : "");
  const [image, setImage] = useState(item ? item.image : "");
  const [isDefault, setIsDefault] = useState(item ? item.isDefault : false);
  const [isActive, setIsActive] = useState(item ? item.status === "Active" : true);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setError("Signature image must be under 1 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
        setError("");
      }
    };
    reader.readAsDataURL(file);
  };

  /** Form submit handler with validation */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Signature name is required");
      return;
    }

    onSave(
      {
        name: name.trim(),
        image,
        isDefault,
        status: isActive ? "Active" : "Inactive",
      },
      item?.id
    );
    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Signature Name */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Signature Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Dr. Marcus Smith"
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {/* Signature Image File */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Signature Image {!item && <span className="text-rose-500">*</span>}
          </Label>
          <Input
            type="file"
            accept="image/*,.svg"
            onChange={handleFileChange}
            className="h-9 text-xs rounded-xs file:mr-3 file:py-1 file:px-2 file:rounded-xs file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200 cursor-pointer"
          />
          {image && (
            <img
              src={image}
              alt="Signature preview"
              className="mt-1.5 h-10 max-w-[180px] object-contain border border-slate-200 dark:border-slate-800 rounded-xs p-1 bg-white"
            />
          )}
        </div>

        {/* Make Default Toggle */}
        <div className="flex items-center justify-between pt-1">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Make a default
          </Label>
          <Switch checked={isDefault} onCheckedChange={setIsDefault} />
        </div>

        {/* Status Toggle - Edit only */}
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
            {item ? "Save Changes" : "Add Signature"}
          </Button>
        </div>
      </form>
  );
};
