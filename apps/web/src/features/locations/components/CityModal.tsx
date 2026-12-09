/**
 * @file CityModal.tsx
 * @description Dialog modal for creating or editing cities using live Countries & States hooks.
 * @module features/locations/components/CityModal
 */

import React, { useEffect, useMemo, useState } from "react";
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
import { useGeographicCountries, useGeographicStates } from "@/lib/hooks/use-geographic";
import type { CityFormData, CityItem, GeographicStatus } from "../types/geographic";

export interface CityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  city?: CityItem | null;
  onSave: (data: CityFormData, id?: string) => void;
}

export const CityModal: React.FC<CityModalProps> = ({
  open,
  onOpenChange,
  city,
  onSave,
}) => {
  const { data: countries = [] } = useGeographicCountries();
  const { data: allStates = [] } = useGeographicStates();
  const isEditing = Boolean(city);

  const [countryName, setCountryName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<GeographicStatus>("Active");

  const stateOptions = useMemo(
    () =>
      allStates
        .filter((s) => !countryCode || s.countryCode === countryCode)
        .map((s) => s.name),
    [allStates, countryCode],
  );

  useEffect(() => {
    if (city) {
      setCountryName(city.countryName);
      setCountryCode(city.countryCode);
      setStateName(city.stateName);
      setName(city.name);
      setStatus(city.status);
    } else {
      const defCode = countries[0]?.code || "";
      const defStates = allStates.filter((s) => s.countryCode === defCode);
      setCountryName(countries[0]?.name || "");
      setCountryCode(defCode);
      setStateName(defStates[0]?.name || "");
      setName("");
      setStatus("Active");
    }
  }, [city, open, countries, allStates]);

  const handleCountryChange = (selectedCode: string) => {
    setCountryCode(selectedCode);
    const found = countries.find((c) => c.code === selectedCode);
    if (found) setCountryName(found.name);
    const firstState = allStates.find((s) => s.countryCode === selectedCode);
    setStateName(firstState?.name || "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !countryCode || !stateName.trim()) return;
    onSave({ countryCode, countryName, stateName: stateName.trim(), name: name.trim(), status }, city?.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit City" : "Add New City"}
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
              State <span className="text-rose-500">*</span>
            </Label>
            {stateOptions.length > 0 ? (
              <Select value={stateName} onValueChange={setStateName}>
                <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent position="popper" side="bottom" sideOffset={4} className="text-xs rounded-xs">
                  {stateOptions.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Enter State Name"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              City Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Los Angeles"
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
              {isEditing ? "Save Changes" : "Add City"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
