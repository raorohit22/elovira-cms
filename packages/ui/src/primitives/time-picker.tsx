import * as React from 'react';
import { cn } from '../lib/utils';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface TimePickerProps {
  value?: string; // "HH:mm" in 24h format
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function TimePicker({
  value,
  onChange,
  className,
  placeholder = 'Select time',
}: TimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  // Parse 24h time to 12h format for UI
  const getParsedTime = () => {
    if (!value) return { hour: '', minute: '', period: 'AM' };
    const [h, m] = value.split(':');
    const hourNum = parseInt(h, 10);
    return {
      hour:
        hourNum === 0
          ? '12'
          : hourNum > 12
            ? (hourNum - 12).toString().padStart(2, '0')
            : hourNum.toString().padStart(2, '0'),
      minute: m,
      period: hourNum >= 12 ? 'PM' : 'AM',
    };
  };

  const { hour, minute, period } = getParsedTime();

  const handleTimeChange = (type: 'hour' | 'minute' | 'period', val: string) => {
    let newHour = hour || '12';
    let newMin = minute || '00';
    let newPeriod = period || 'AM';

    if (type === 'hour') newHour = val;
    if (type === 'minute') newMin = val;
    if (type === 'period') newPeriod = val;

    // Convert back to 24h format
    let h24 = parseInt(newHour, 10);
    if (newPeriod === 'PM' && h24 !== 12) h24 += 12;
    if (newPeriod === 'AM' && h24 === 12) h24 = 0;

    const finalValue = `${h24.toString().padStart(2, '0')}:${newMin}`;
    onChange(finalValue);
  };

  // Generate 12 hours
  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  // Generate 5-minute intervals for better UX (12 items)
  const minutes = Array.from({ length: 60 }, (_, i) => (i * 1).toString().padStart(2, '0'));
  const periods = ['AM', 'PM'];

  const displayValue = value ? `${hour}:${minute} ${period}` : placeholder;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal border-slate-200 dark:border-slate-700 h-[40px] rounded-md shadow-xs px-3 relative',
            !value && 'text-slate-500 dark:text-slate-400',
            className,
          )}
        >
          {displayValue}
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <i className="ti ti-clock text-slate-400 text-lg"></i>
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2 z-[1100] rounded-lg" align="start">
        <div className="flex gap-1.5 h-[100px]">
          {/* Hours */}
          <div className="w-[40px] rounded-sm bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/50 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-col p-1 gap-0.5">
              {hours.map((h) => (
                <Button
                  key={h}
                  variant={hour === h ? 'default' : 'ghost'}
                  className={cn(
                    'w-full h-7 text-xs shrink-0 font-medium px-0',
                    hour === h && 'shadow-xs text-white',
                  )}
                  onClick={() => handleTimeChange('hour', h)}
                >
                  {h}
                </Button>
              ))}
            </div>
          </div>

          {/* Minutes */}
          <div className="w-[40px] rounded-sm bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/50 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-col p-1 gap-0.5">
              {minutes.map((m) => (
                <Button
                  key={m}
                  variant={minute === m ? 'default' : 'ghost'}
                  className={cn(
                    'w-full h-7 text-xs shrink-0 font-medium px-0',
                    minute === m && 'shadow-xs text-white',
                  )}
                  onClick={() => handleTimeChange('minute', m)}
                >
                  {m}
                </Button>
              ))}
            </div>
          </div>

          {/* AM/PM */}
          <div className="flex flex-col gap-0.5 w-[40px] bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/50 rounded-sm p-1">
            {periods.map((p) => (
              <Button
                key={p}
                variant={period === p ? 'default' : 'ghost'}
                className={cn(
                  'w-full h-7 text-xs shrink-0 font-medium px-0',
                  period === p && 'shadow-xs text-white',
                )}
                onClick={() => handleTimeChange('period', p)}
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
