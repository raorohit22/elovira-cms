import * as React from "react";
import { Clock as ClockIcon } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../button/button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";

export interface TimePickerProps {
  /** Selected time formatted as 24-hour `HH:mm`. */
  value?: string;
  /** Change handler emitting updated `HH:mm` value. */
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

/**
 * Scrollable 12-hour popover time selector emitting canonical 24-hour `HH:mm` strings.
 */
export function TimePicker({
  value,
  onChange,
  className,
  placeholder = "Select time",
}: TimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const getParsedTime = () => {
    if (!value) return { hour: "", minute: "", period: "AM" };
    const [h, m] = value.split(":");
    const hourNum = parseInt(h, 10);
    return {
      hour:
        hourNum === 0
          ? "12"
          : hourNum > 12
            ? (hourNum - 12).toString().padStart(2, "0")
            : hourNum.toString().padStart(2, "0"),
      minute: m,
      period: hourNum >= 12 ? "PM" : "AM",
    };
  };

  const { hour, minute, period } = getParsedTime();

  const handleTimeChange = (
    type: "hour" | "minute" | "period",
    val: string
  ) => {
    let newHour = hour || "12";
    let newMin = minute || "00";
    let newPeriod = period || "AM";

    if (type === "hour") newHour = val;
    if (type === "minute") newMin = val;
    if (type === "period") newPeriod = val;

    let h24 = parseInt(newHour, 10);
    if (newPeriod === "PM" && h24 !== 12) h24 += 12;
    if (newPeriod === "AM" && h24 === 12) h24 = 0;

    onChange(`${h24.toString().padStart(2, "0")}:${newMin}`);
  };

  const hours = Array.from({ length: 12 }, (_, i) =>
    (i + 1).toString().padStart(2, "0")
  );
  const minutes = Array.from({ length: 60 }, (_, i) =>
    i.toString().padStart(2, "0")
  );
  const periods = ["AM", "PM"];
  const displayValue = value ? `${hour}:${minute} ${period}` : placeholder;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-slot="time-picker-trigger"
          className={cn(
            "relative h-[40px] w-full justify-start rounded-md border-input px-3 text-left font-normal shadow-xs",
            !value && "text-muted-foreground",
            className
          )}
        >
          {displayValue}
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="z-[1100] w-auto rounded-lg p-2" align="start">
        <div className="flex h-[100px] gap-1.5">
          <div className="w-[40px] overflow-y-auto rounded-sm border border-border/60 bg-muted/40 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex flex-col gap-0.5 p-1">
              {hours.map((h) => (
                <Button
                  key={h}
                  variant={hour === h ? "default" : "ghost"}
                  className={cn(
                    "h-7 w-full shrink-0 px-0 text-xs font-medium",
                    hour === h && "shadow-xs"
                  )}
                  onClick={() => handleTimeChange("hour", h)}
                >
                  {h}
                </Button>
              ))}
            </div>
          </div>

          <div className="w-[40px] overflow-y-auto rounded-sm border border-border/60 bg-muted/40 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex flex-col gap-0.5 p-1">
              {minutes.map((m) => (
                <Button
                  key={m}
                  variant={minute === m ? "default" : "ghost"}
                  className={cn(
                    "h-7 w-full shrink-0 px-0 text-xs font-medium",
                    minute === m && "shadow-xs"
                  )}
                  onClick={() => handleTimeChange("minute", m)}
                >
                  {m}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex w-[40px] flex-col gap-0.5 rounded-sm border border-border/60 bg-muted/40 p-1">
            {periods.map((p) => (
              <Button
                key={p}
                variant={period === p ? "default" : "ghost"}
                className={cn(
                  "h-7 w-full shrink-0 px-0 text-xs font-medium",
                  period === p && "shadow-xs"
                )}
                onClick={() => handleTimeChange("period", p)}
              >
                {p}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
