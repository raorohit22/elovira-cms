/**
 * @file PharmacistInventoryPreferencesForm.tsx
 * @description Pharmacist inventory preferences form matching pharmacist-inventory-preferences.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistInventoryPreferencesForm
 */

import React, { useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const PharmacistInventoryPreferencesForm: React.FC = () => {
  const [lowStockThreshold, setLowStockThreshold] = useState("20");
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [expiryLeadTime, setExpiryLeadTime] = useState("30 Days before expiry");
  const [expiryAlerts, setExpiryAlerts] = useState(true);
  const [autoReorder, setAutoReorder] = useState(false);
  const [defaultSupplier, setDefaultSupplier] = useState("MedSupply Co.");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Inventory preferences updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Inventory Preferences
        </h2>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Low Stock Threshold
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Alert when stock falls below this quantity
            </p>
          </div>
          <div>
            <Input
              type="number"
              min="0"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Low Stock Alerts
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Send notifications when medicines dip below safe threshold
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={lowStockAlerts} onCheckedChange={setLowStockAlerts} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Expiry Alert Lead Time
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Advance warning window for batch expiration
            </p>
          </div>
          <div>
            <Select value={expiryLeadTime} onValueChange={setExpiryLeadTime}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="7 Days before expiry" className="text-xs">
                  7 Days before expiry
                </SelectItem>
                <SelectItem value="15 Days before expiry" className="text-xs">
                  15 Days before expiry
                </SelectItem>
                <SelectItem value="30 Days before expiry" className="text-xs">
                  30 Days before expiry
                </SelectItem>
                <SelectItem value="60 Days before expiry" className="text-xs">
                  60 Days before expiry
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Expiry Alerts
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Enable proactive alerts for near-expiry drugs
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={expiryAlerts} onCheckedChange={setExpiryAlerts} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Auto-Reorder
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Automatically draft purchase orders when critical drugs deplete
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={autoReorder} onCheckedChange={setAutoReorder} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Supplier
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Preferred vendor for general pharmaceutical procurement
            </p>
          </div>
          <div>
            <Select value={defaultSupplier} onValueChange={setDefaultSupplier}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="MedSupply Co." className="text-xs">MedSupply Co.</SelectItem>
                <SelectItem value="PharmaCare Ltd." className="text-xs">PharmaCare Ltd.</SelectItem>
                <SelectItem value="GlaxoSmith Pharma" className="text-xs">GlaxoSmith Pharma</SelectItem>
                <SelectItem value="Wellness Distributors" className="text-xs">Wellness Distributors</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
