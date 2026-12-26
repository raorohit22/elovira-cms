/**
 * @file StateModal.tsx
 * @description Dialog modal for creating or editing states using live `useGeographicCountries()`.
 * @module features/locations/components/StateModal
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
import { useGeographicCountries } from "@/lib/hooks/use-geographic";
import type { GeographicStatus, StateFormData, StateItem } from "../types/geographic";

export interface StateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state?: StateItem | null;
  onSave: (data: StateFormData, id?: string) => void;
}

export const StateModal: React.FC<StateModalProps> = ({
  open,
  onOpenChange,
  state,
  onSave,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
      <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
          {state ? "Edit State" : "Add New State"}
        </DialogTitle>
      </DialogHeader>
      {open ? (
        <StateForm
          key={state?.id ?? "new"}
          onOpenChange={onOpenChange}
          state={state}
          onSave={onSave}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const StateForm: React.FC<Omit<StateModalProps, "open">> = ({
  onOpenChange,
  state,
  onSave,
}) => {
  const { data: countries = [] } = useGeographicCountries();
  const isEditing = Boolean(state);

  const [countryName, setCountryName] = useState(state?.countryName ?? "");
  const [countryCode, setCountryCode] = useState(state?.countryCode ?? "");
  const [stateCode, setStateCode] = useState(state?.stateCode ?? "");
  const [name, setName] = useState(state?.name ?? "");
  const [status, setStatus] = useState<GeographicStatus>(state?.status ?? "Active");

  const resolvedCountryCode = countryCode || countries[0]?.code || "";
  const resolvedCountryName =
    countryName ||
    countries.find((c) => c.code === resolvedCountryCode)?.name ||
    countries[0]?.name ||
    "";

  const handleCountryChange = (selectedCode: string) => {
    setCountryCode(selectedCode);
    const found = countries.find((c) => c.code === selectedCode);
    setCountryName(found?.name ?? "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !resolvedCountryCode) return;
    onSave(
      {
        countryCode: resolvedCountryCode,
        countryName: resolvedCountryName,
        stateCode: stateCode.trim().toUpperCase() || undefined,
        name: name.trim(),
        status,
      },
      state?.id,
    );
    onOpenChange(false);
  };

  return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedCountryCode} onValueChange={handleCountryChange}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent position="popper" side="bottom" sideOffset={4} className="text-xs rounded-xs">
                {countries.map((c) => (
                  <SelectItem key={c.id} value={c.code}>
                    {c.name} ({c.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                State Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. California"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                State Code
              </Label>
              <Input
                maxLength={12}
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value.toUpperCase())}
                placeholder="e.g. CA"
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
              {isEditing ? "Save Changes" : "Add State"}
            </Button>
          </div>
        </form>
  );
};
