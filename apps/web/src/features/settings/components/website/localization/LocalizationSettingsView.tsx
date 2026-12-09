/**
 * @file LocalizationSettingsView.tsx
 * @description Regional formatting, timezone, and multi-currency settings wired to `/localization`.
 *
 * @module features/settings/components/website/localization/LocalizationSettingsView
 */

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, Save } from "lucide-react";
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
import { apiClient } from "@/lib/api-client";

interface LocalizationPrefs {
  activeLocale: string;
  timezone: string;
  startWeekOn: string;
  dateFormat: string;
  timeFormat: string;
  defaultCurrency: string;
}

interface CurrencyDef {
  code: string;
  name: string;
  symbol: string;
  rateToBase: number;
}

export const LocalizationSettingsView: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: prefs } = useQuery<LocalizationPrefs>({
    queryKey: ["localization-settings"],
    queryFn: () => apiClient.get<LocalizationPrefs>("/localization/settings"),
  });

  const { data: currencies = [] } = useQuery<CurrencyDef[]>({
    queryKey: ["localization-currencies"],
    queryFn: () => apiClient.get<CurrencyDef[]>("/localization/currencies"),
  });

  const [timezone, setTimezone] = useState("(+5:30) GMT");
  const [startWeekOn, setStartWeekOn] = useState("Monday");
  const [dateFormat, setDateFormat] = useState("YYYY-MM-DD");
  const [timeFormat, setTimeFormat] = useState("24 Hours");
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [feedback, setFeedback] = useState("");

  const [convAmount, setConvAmount] = useState("100");
  const [convFrom, setConvFrom] = useState("USD");
  const [convTo, setConvTo] = useState("INR");
  const [convOutput, setConvOutput] = useState("");

  useEffect(() => {
    if (!prefs) return;
    setTimezone(prefs.timezone || "(+5:30) GMT");
    setStartWeekOn(prefs.startWeekOn || "Monday");
    setDateFormat(prefs.dateFormat || "YYYY-MM-DD");
    setTimeFormat(prefs.timeFormat || "24 Hours");
    setDefaultCurrency(prefs.defaultCurrency || "USD");
  }, [prefs]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.put("/localization/settings", {
        timezone,
        startWeekOn,
        dateFormat,
        timeFormat,
        defaultCurrency,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["localization-settings"] });
      setFeedback("Regional formatting preferences saved to PostgreSQL.");
    },
  });

  const handleConvert = async () => {
    try {
      const res = await apiClient.get<{ amount: number; formatted: string }>(
        `/localization/currencies/convert?amount=${encodeURIComponent(convAmount)}&from=${encodeURIComponent(convFrom)}&to=${encodeURIComponent(convTo)}`,
      );
      setConvOutput(`${convAmount} ${convFrom} = ${res.formatted}`);
    } catch (err) {
      setConvOutput(err instanceof Error ? err.message : "Currency not registered for tenant.");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800"
      >
        <h6 className="text-xs font-semibold uppercase tracking-wide text-slate-800 dark:text-slate-200">
          Regional Date, Timezone & Currency Defaults
        </h6>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Timezone</Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="(+5:30) GMT">(+5:30) IST - Asia/Kolkata</SelectItem>
                <SelectItem value="(GMT +0:00) UTC">(GMT +0:00) UTC</SelectItem>
                <SelectItem value="(GMT -5:00) EST">(GMT -5:00) US Eastern</SelectItem>
                <SelectItem value="(GMT +1:00) CET">(GMT +1:00) Central Europe</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Start Week On</Label>
            <Select value={startWeekOn} onValueChange={setStartWeekOn}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Monday">Monday</SelectItem>
                <SelectItem value="Sunday">Sunday</SelectItem>
                <SelectItem value="Saturday">Saturday</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Date Format</Label>
            <Select value={dateFormat} onValueChange={setDateFormat}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Time Format</Label>
            <Select value={timeFormat} onValueChange={setTimeFormat}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="24 Hours">24 Hours</SelectItem>
                <SelectItem value="12 Hours">12 Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Default Currency</Label>
            <Input value={defaultCurrency} onChange={(e) => setDefaultCurrency(e.target.value.toUpperCase())} className="h-9 text-xs rounded-xs font-mono" />
          </div>
        </div>
        {feedback && <p className="text-xs text-primary">{feedback}</p>}
        <div className="flex justify-end">
          <Button type="submit" size="sm" className="bg-primary text-white text-xs">
            <Save className="h-3.5 w-3.5 mr-1.5" /> Save Localization
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        <h6 className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5">
          <ArrowRightLeft className="h-3.5 w-3.5 text-primary" /> Exchange Conversion Calculator
        </h6>
        <div className="flex flex-wrap items-center gap-2">
          <Input value={convAmount} onChange={(e) => setConvAmount(e.target.value)} className="h-8 w-24 text-xs" />
          <Input value={convFrom} onChange={(e) => setConvFrom(e.target.value.toUpperCase())} className="h-8 w-20 text-xs font-mono" />
          <span className="text-xs">to</span>
          <Input value={convTo} onChange={(e) => setConvTo(e.target.value.toUpperCase())} className="h-8 w-20 text-xs font-mono" />
          <Button type="button" size="sm" variant="outline" onClick={handleConvert} className="h-8 text-xs">Convert</Button>
          {convOutput && <span className="text-xs font-semibold text-primary ml-2">{convOutput}</span>}
        </div>
        {currencies.length > 0 && (
          <p className="text-[11px] text-muted-foreground">
            Registered tenant currencies: {currencies.map((c) => `${c.code} (${c.symbol})`).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
};
