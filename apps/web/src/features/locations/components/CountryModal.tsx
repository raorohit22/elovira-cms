/**
 * @file CountryModal.tsx
 * @description Dialog modal for creating or editing countries wired to `/clinic/geographic/countries`.
 * @module features/locations/components/CountryModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import type { CountryFormData, CountryItem, GeographicStatus } from "../types/geographic";

export interface CountryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  country?: CountryItem | null;
  onSave: (data: CountryFormData, id?: string) => void;
}

export const CountryModal: React.FC<CountryModalProps> = ({
  open,
  onOpenChange,
  country,
  onSave,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
      <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
          {country ? "Edit Country" : "Add New Country"}
        </DialogTitle>
      </DialogHeader>
      {open ? (
        <CountryForm
          key={country?.id ?? "new"}
          onOpenChange={onOpenChange}
          country={country}
          onSave={onSave}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const CountryForm: React.FC<Omit<CountryModalProps, "open">> = ({
  onOpenChange,
  country,
  onSave,
}) => {
  const isEditing = Boolean(country);
  const [code, setCode] = useState(country?.code ?? "");
  const [name, setName] = useState(country?.name ?? "");
  const [isoAlpha3, setIsoAlpha3] = useState(country?.isoAlpha3 ?? "");
  const [phoneCode, setPhoneCode] = useState(country?.phoneCode ?? "");
  const [status, setStatus] = useState<GeographicStatus>(country?.status ?? "Active");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    onSave(
      {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        isoAlpha3: isoAlpha3.trim().toUpperCase() || undefined,
        phoneCode: phoneCode.trim() || undefined,
        status,
      },
      country?.id,
    );
    onOpenChange(false);
  };

  return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. United States"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                ISO-2 Code <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="US"
                disabled={isEditing}
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                ISO Alpha-3
              </Label>
              <Input
                maxLength={3}
                value={isoAlpha3}
                onChange={(e) => setIsoAlpha3(e.target.value.toUpperCase())}
                placeholder="USA"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Code
              </Label>
              <Input
                maxLength={10}
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
                placeholder="+1"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select value={status} onValueChange={(val) => setStatus(val as GeographicStatus)}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent position="popper" side="bottom" sideOffset={4} className="text-xs rounded-xs">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs h-8 px-4 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium"
            >
              {isEditing ? "Save Changes" : "Add Country"}
            </Button>
          </div>
        </form>
  );
};
