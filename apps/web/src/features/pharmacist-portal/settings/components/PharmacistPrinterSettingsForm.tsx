/**
 * @file PharmacistPrinterSettingsForm.tsx
 * @description Pharmacist label and prescription printer configuration matching pharmacist-printer-settings.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistPrinterSettingsForm
 */

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export const PharmacistPrinterSettingsForm: React.FC = () => {
  const [prescriptionPrinter, setPrescriptionPrinter] = useState("HP LaserJet Pro");
  const [labelPrinter, setLabelPrinter] = useState("Zebra ZD220");
  const [paperSize, setPaperSize] = useState("A4");
  const [printPreview, setPrintPreview] = useState(true);

  const handleTestPrint = () => {
    toast.success(`Sent test diagnostic page to "${labelPrinter}".`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Pharmacy printer configurations saved.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Printer Settings
        </h2>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Prescription Printer
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Primary hardware for receipts and multi-page scripts
            </p>
          </div>
          <div>
            <Select value={prescriptionPrinter} onValueChange={setPrescriptionPrinter}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="HP LaserJet Pro" className="text-xs">
                  HP LaserJet Pro
                </SelectItem>
                <SelectItem value="Epson L3150" className="text-xs">
                  Epson L3150
                </SelectItem>
                <SelectItem value="Brother HL-L2350DW" className="text-xs">
                  Brother HL-L2350DW
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Label Printer
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Thermal printer for medication vial adhesive labels
            </p>
          </div>
          <div>
            <Select value={labelPrinter} onValueChange={setLabelPrinter}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Zebra ZD220" className="text-xs">
                  Zebra ZD220
                </SelectItem>
                <SelectItem value="Dymo LabelWriter 450" className="text-xs">
                  Dymo LabelWriter 450
                </SelectItem>
                <SelectItem value="Brother QL-800" className="text-xs">
                  Brother QL-800
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Paper Size
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Target paper standard for prescriptions
            </p>
          </div>
          <div>
            <Select value={paperSize} onValueChange={setPaperSize}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="A4" className="text-xs">A4</SelectItem>
                <SelectItem value="A5" className="text-xs">A5</SelectItem>
                <SelectItem value="Thermal 4x6" className="text-xs">Thermal 4x6</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Print Preview
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Always display interactive preview modal before printing
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={printPreview} onCheckedChange={setPrintPreview} />
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestPrint}
            className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
          >
            <Printer className="w-3.5 h-3.5 mr-1" />
            Test Print
          </Button>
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
