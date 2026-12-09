import * as React from "react";
import { addDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import type { DateRange, DayPickerProps } from "react-day-picker";
import { cn } from "../../utils/cn";
import { Button } from "../button/button";
import { Calendar } from "../calendar/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select/select";

export interface DatePickerProps
  extends Omit<DayPickerProps, "mode" | "selected" | "onSelect"> {
  date?: Date;
  setDate: (date?: Date) => void;
  className?: string;
  placeholder?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}

/**
 * Single-date popover input built over Calendar, Popover, and Button primitives.
 */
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
          variant="outline"
          data-slot="date-picker-trigger"
          className={cn(
            "relative h-[40px] w-full justify-start rounded-md border-input px-3 text-left font-normal shadow-xs",
            !date && "text-muted-foreground",
            className
          )}
        >
          {date ? format(date, "MM/dd/yyyy") : <span>{placeholder}</span>}
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="z-[1100] w-auto p-0" align="start">
        <Calendar
          {...props}
          mode="single"
          selected={date}
          onSelect={(selectedDate) => setDate(selectedDate)}
        />
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePickerProps
  extends Omit<DayPickerProps, "mode" | "selected" | "onSelect" | "numberOfMonths"> {
  date?: { from?: Date; to?: Date };
  setDate: (date?: { from?: Date; to?: Date }) => void;
  className?: string;
  buttonClassName?: string;
  placeholder?: string;
  dateFormat?: string;
  iconPosition?: "left" | "right";
  numberOfMonths?: number;
  align?: "start" | "center" | "end";
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}

/**
 * Two-endpoint date range popover picker for analytics and filtering toolbars.
 */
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
  const formatDateLabel = (value: Date) => {
    try {
      return format(value, dateFormat);
    } catch {
      return format(value, "dd MMM yy");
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

  const selectedRange: DateRange | undefined = date?.from
    ? { from: date.from, to: date.to }
    : undefined;

  return (
    <div className={cn("inline-flex", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            data-slot="date-range-picker-trigger"
            className={cn(
              "h-9 w-[240px] justify-start gap-2 rounded-sm border-input bg-card px-3 text-left text-xs font-normal shadow-xs transition-colors hover:bg-muted/60",
              !date?.from && "text-muted-foreground",
              buttonClassName
            )}
          >
            {iconPosition === "left" && (
              <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            <span className="truncate font-medium text-foreground">{label}</span>
            {iconPosition === "right" && (
              <CalendarIcon className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="z-[1100] w-auto p-0" align={align}>
          <div className="p-1">
            <Calendar
              {...props}
              mode="range"
              defaultMonth={date?.from || new Date()}
              selected={selectedRange}
              onSelect={(range) => setDate(range)}
              numberOfMonths={numberOfMonths}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/**
 * Date picker enhanced with quick preset jump options (Today, Tomorrow, In 3 days, In a week).
 */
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
          variant="outline"
          data-slot="date-picker-presets-trigger"
          className={cn(
            "relative h-[40px] w-full justify-start rounded-md border-input px-3 text-left font-normal shadow-xs",
            !date && "text-muted-foreground",
            className
          )}
        >
          {date ? format(date, "MM/dd/yyyy") : <span>{placeholder}</span>}
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="z-[1100] flex w-auto flex-col space-y-2 p-2"
        align="start"
      >
        <Select
          onValueChange={(value) =>
            setDate(addDays(new Date(), parseInt(value, 10)))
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
        <div className="rounded-md border border-border">
          <Calendar
            {...props}
            mode="single"
            selected={date}
            onSelect={(selectedDate) => setDate(selectedDate)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
