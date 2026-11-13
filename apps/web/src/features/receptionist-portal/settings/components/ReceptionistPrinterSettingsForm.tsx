/**
 * @file ReceptionistPrinterSettingsForm.tsx
 * @description Printer Configuration form matching receptionist-printer-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistPrinterSettingsForm
 */

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistPrinterSettingsForm: React.FC = () => {
  const [tokenPrinter, setTokenPrinter] = useState("epson_tm");
  const [receiptPrinter, setReceiptPrinter] = useState("hp_laser");
  const [paperSize, setPaperSize] = useState("80mm");
  const [printPreview, setPrintPreview] = useState(false);
  const [autoCut, setAutoCut] = useState(true);
  const [printCopies, setPrintCopies] = useState("1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Printer settings saved successfully!");
  };

  const handleTestPrint = () => {
    toast.info("Sending test token to thermal printer...");
    setTimeout(() => {
      toast.success("Test print completed successfully!");
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Printer Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage hardware thermal receipt printers, token dispensers, and page formatting.
        </p>
      </div>

      <div className="space-y-5">
        {/* Token Printer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Token Printer
            </label>
            <span className="text-[11px] text-muted-foreground">
              Hardware device for queue token slips
            </span>
          </div>
          <div className="sm:col-span-2 max-w-sm">
            <Select value={tokenPrinter} onValueChange={setTokenPrinter}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select printer" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="epson_tm">Epson TM-T88VI Thermal (USB / LAN)</SelectItem>
                <SelectItem value="bixolon">Bixolon SRP-350III (USB)</SelectItem>
                <SelectItem value="star_tsp">Star Micronics TSP143III (LAN)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Receipt Printer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Receipt Printer
            </label>
            <span className="text-[11px] text-muted-foreground">
              Device for billing invoices and payment vouchers
            </span>
          </div>
          <div className="sm:col-span-2 max-w-sm">
            <Select value={receiptPrinter} onValueChange={setReceiptPrinter}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select printer" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="hp_laser">HP LaserJet Pro MFP M428fdw (Network)</SelectItem>
                <SelectItem value="epson_ecotank">Epson EcoTank L3250 (Wi-Fi)</SelectItem>
                <SelectItem value="brother_hl">Brother HL-L2350DW (Laser)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Default Paper Size */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Default Paper Size
            </label>
            <span className="text-[11px] text-muted-foreground">
              Standard paper roll width or sheet size
            </span>
          </div>
          <div className="sm:col-span-2 max-w-sm">
            <Select value={paperSize} onValueChange={setPaperSize}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select size" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="80mm">Thermal 80mm Roll (Standard)</SelectItem>
                <SelectItem value="58mm">Thermal 58mm Roll</SelectItem>
                <SelectItem value="a4">Standard A4 Sheet</SelectItem>
                <SelectItem value="letter">US Letter (8.5 x 11 in)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Copies */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Number of Copies
            </label>
            <span className="text-[11px] text-muted-foreground">
              Default print count per transaction
            </span>
          </div>
          <div className="sm:col-span-2 max-w-sm">
            <Select value={printCopies} onValueChange={setPrintCopies}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select copies" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="1">1 Copy (Patient Only)</SelectItem>
                <SelectItem value="2">2 Copies (Patient + Hospital Records)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Switches */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Print Preview Before Printing</p>
              <p className="text-[11px] text-muted-foreground">
                Display dialog preview prior to sending raw commands to printer
              </p>
            </div>
            <Switch
              checked={printPreview}
              onCheckedChange={setPrintPreview}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Auto-Cut Paper After Print</p>
              <p className="text-[11px] text-muted-foreground">
                Trigger mechanical cutter on thermal slip completion
              </p>
            </div>
            <Switch
              checked={autoCut}
              onCheckedChange={setAutoCut}
            />
          </div>
        </div>

        {/* Test Print Box */}
        <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-foreground">Hardware Connectivity Check</p>
            <p className="text-[11px] text-muted-foreground">
              Verify if the local thermal dispenser is online and responding.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestPrint}
            className="h-8 text-xs rounded-xs font-medium"
          >
            <Printer className="h-3.5 w-3.5 mr-1" />
            Test Print
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => toast.info("Settings reverted")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Printer Settings
        </Button>
      </div>
    </form>
  );
};
