/**
 * @file CountryModal.tsx
 * @description Dialog modal for creating or editing countries matching #add_countries / #edit_countries in countries.html.
 *
 * Implements:
 * - Country Code and Country Name fields
 * - Status selection (Active / Inactive)
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward-anchored dropdowns (position="popper" side="bottom" sideOffset={4})
 *
 * @module features/locations/components/CountryModal
 */

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_LOOKUP } from "../data/mock-geographic";
import type { CountryItem, CountryFormData, GeographicStatus } from "../types/geographic";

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
}) => {
  const isEditing = Boolean(country);

  const [code, setCode] = useState("US");
  const [name, setName] = useState("USA");
  const [status, setStatus] = useState<GeographicStatus>("Active");

  useEffect(() => {
    if (country) {
      setCode(country.code);
      setName(country.name);
      setStatus(country.status);
    } else {
      setCode("US");
      setName("USA");
      setStatus("Active");
    }
  }, [country, open]);

  const handleSelectCountry = (selectedName: string) => {
    setName(selectedName);
    const found = COUNTRY_LOOKUP.find((c) => c.name === selectedName);
    if (found) {
      setCode(found.code);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;

    onSave(
      {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        status,
      },
      country?.id
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit Country" : "Add New Country"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Country Name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country Name <span className="text-rose-500">*</span>
            </Label>
            <Select value={name} onValueChange={handleSelectCountry}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {COUNTRY_LOOKUP.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name} ({c.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Country Code */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country Code <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. US"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs font-mono"
            />
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as GeographicStatus)}
            >
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Action Buttons */}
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
      </DialogContent>
    </Dialog>
  );
};
