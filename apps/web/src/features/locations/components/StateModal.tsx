/**
 * @file StateModal.tsx
 * @description Dialog modal for creating or editing states using live `useGeographicCountries()`.
 * @module features/locations/components/StateModal
 */

import React, { useEffect, useState } from "react";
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
}) => {
  const { data: countries = [] } = useGeographicCountries();
  const isEditing = Boolean(state);

  const [countryName, setCountryName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<GeographicStatus>("Active");

  useEffect(() => {
    if (state) {
      setCountryName(state.countryName);
      setCountryCode(state.countryCode);
      setName(state.name);
      setStatus(state.status);
    } else {
      setCountryName(countries[0]?.name || "");
      setCountryCode(countries[0]?.code || "");
      setName("");
      setStatus("Active");
    }
  }, [state, open, countries]);

  const handleCountryChange = (selectedCode: string) => {
    setCountryCode(selectedCode);
    const found = countries.find((c) => c.code === selectedCode);
    if (found) setCountryName(found.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !countryCode) return;
    onSave({ countryCode, countryName, name: name.trim(), status }, state?.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit State" : "Add New State"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country <span className="text-rose-500">*</span>
            </Label>
            <Select value={countryCode} onValueChange={handleCountryChange}>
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
      </DialogContent>
    </Dialog>
  );
};
