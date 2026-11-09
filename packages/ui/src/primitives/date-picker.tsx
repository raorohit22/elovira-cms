import * as React from "react";
import { addDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DatePickerProps extends Omit<
  React.ComponentProps<typeof Calendar>,
  "mode" | "selected" | "onSelect"
> {
  date?: Date;
  setDate: (date?: Date) => void;
  className?: string;
  placeholder?: string;
}

export function DatePicker({
  date,
  setDate,
  className,
  placeholder = "Pick a date",
  ...props
}: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal border-slate-200 dark:border-slate-700 h-[40px] rounded-md shadow-xs px-3 relative",
            !date && "text-slate-500 dark:text-slate-400",
            className,
          )}
        >
          {date ? format(date, "MM/dd/yyyy") : <span>{placeholder}</span>}
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <i className="ti ti-calendar text-slate-400 text-lg"></i>
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 z-[1100]" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate as any}
          {...props}
        />
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePickerProps extends Omit<
  React.ComponentProps<typeof Calendar>,
  "mode" | "selected" | "onSelect"
> {
  date?: { from?: Date; to?: Date };
  setDate: (date?: { from?: Date; to?: Date }) => void;
  className?: string;
  buttonClassName?: string;
  placeholder?: string;
  dateFormat?: string;
  iconPosition?: "left" | "right";
  numberOfMonths?: number;
  align?: "start" | "center" | "end";
}

export function DateRangePicker({
  date,
  setDate,
  className,
  buttonClassName,
  placeholder = "Pick a date range",
  dateFormat = "dd MMM yy",
  iconPosition = "left",
  numberOfMonths = 2,
  align = "start",
  ...props
}: DateRangePickerProps) {
  const formatDateLabel = (d: Date) => {
    try {
      return format(d, dateFormat);
    } catch {
      return format(d, "dd MMM yy");
    }
  };

  const label = date?.from ? (
    date.to ? (
      <>
        {formatDateLabel(date.from)} - {formatDateLabel(date.to)}
      </>
    ) : (
      formatDateLabel(date.from)
    )
  ) : (
    <span>{placeholder}</span>
  );

  return (
    <div className={cn("inline-flex", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[240px] justify-start text-left font-normal border-slate-200 dark:border-slate-700 h-9 rounded-sm shadow-xs px-3 text-xs bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors gap-2",
              !date?.from && "text-slate-500 dark:text-slate-400",
              buttonClassName,
            )}
          >
            {iconPosition === "left" && (
              <CalendarIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
              {label}
            </span>
            {iconPosition === "right" && (
              <CalendarIcon className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 z-[1100]" align={align}>
          <div className="p-1">
            <Calendar
              // initialFocus
              mode="range"
              defaultMonth={date?.from || new Date()}
              selected={date as any}
              onSelect={setDate as any}
              numberOfMonths={numberOfMonths}
              {...props}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function DatePickerWithPresets({
  date,
  setDate,
  className,
  placeholder = "Pick a date",
  ...props
}: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal border-slate-200 dark:border-slate-700 h-[40px] rounded-md shadow-xs px-3 relative",
            !date && "text-slate-500 dark:text-slate-400",
            className,
          )}
        >
          {date ? format(date, "MM/dd/yyyy") : <span>{placeholder}</span>}
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <i className="ti ti-calendar text-slate-400 text-lg"></i>
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-auto flex-col space-y-2 p-2 z-[1100]"
        align="start"
      >
        <Select
          onValueChange={(value) =>
            setDate(addDays(new Date(), parseInt(value)))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent position="popper" className="z-[1110]">
            <SelectItem value="0">Today</SelectItem>
            <SelectItem value="1">Tomorrow</SelectItem>
            <SelectItem value="3">In 3 days</SelectItem>
            <SelectItem value="7">In a week</SelectItem>
          </SelectContent>
        </Select>
        <div className="rounded-md border border-slate-200 dark:border-slate-800">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate as any}
            {...props}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
