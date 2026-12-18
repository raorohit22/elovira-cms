/**
 * @fileoverview Accessible 6-Digit Masked PIN Input with Optional Touch Keypad
 * @module features/fast-lock/components/PinInput
 */

import React, { useEffect, useRef, useState } from 'react';
import { Delete, Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '@elovira/ui';
import { cn } from '@/lib/utils';

export interface PinInputProps {
  id?: string;
  value: string;
  onChange: (pin: string) => void;
  onComplete?: (pin: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  hasError?: boolean;
  showKeypad?: boolean;
  label?: string;
  className?: string;
}

const PIN_LENGTH = 6;
const DIGIT_INDICES = [0, 1, 2, 3, 4, 5] as const;
const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'] as const;

export const PinInput: React.FC<PinInputProps> = ({
  id = 'fast-lock-pin',
  value,
  onChange,
  onComplete,
  disabled = false,
  autoFocus = false,
  hasError = false,
  showKeypad = false,
  label = '6-Digit PIN',
  className,
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [revealDigits, setRevealDigits] = useState(false);

  const digits = DIGIT_INDICES.map((i) => value[i] ?? '');

  useEffect(() => {
    if (autoFocus && !disabled) {
      const targetIndex = Math.min(value.length, PIN_LENGTH - 1);
      const timer = window.setTimeout(() => {
        inputRefs.current[targetIndex]?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [autoFocus, disabled, value.length]);

  const emitPin = (nextDigits: string[]) => {
    const joined = nextDigits.join('').replace(/\D/g, '').slice(0, PIN_LENGTH);
    onChange(joined);
    if (joined.length === PIN_LENGTH && onComplete) {
      onComplete(joined);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    if (disabled) return;
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      emitPin(next);
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, PIN_LENGTH).split('');
      const next = DIGIT_INDICES.map((i) => pasted[i] ?? '');
      emitPin(next);
      inputRefs.current[Math.min(pasted.length, PIN_LENGTH - 1)]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    emitPin(next);
    if (index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        emitPin(next);
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < PIN_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, PIN_LENGTH);
    if (!pasted) return;
    const next = DIGIT_INDICES.map((i) => pasted[i] ?? '');
    emitPin(next);
    inputRefs.current[Math.min(pasted.length, PIN_LENGTH - 1)]?.focus();
  };

  const handleKeypadPress = (key: (typeof KEYPAD_KEYS)[number]) => {
    if (disabled) return;
    if (key === 'CLEAR') {
      onChange('');
      inputRefs.current[0]?.focus();
      return;
    }
    if (key === 'BACK') {
      const next = value.slice(0, -1);
      onChange(next);
      inputRefs.current[Math.max(0, next.length - 1)]?.focus();
      return;
    }
    if (value.length >= PIN_LENGTH) return;
    const nextValue = `${value}${key}`.slice(0, PIN_LENGTH);
    onChange(nextValue);
    if (nextValue.length === PIN_LENGTH && onComplete) {
      onComplete(nextValue);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-center gap-2" role="group" aria-label={label}>
        {DIGIT_INDICES.map((idx) => (
          <Input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            id={idx === 0 ? id : `${id}-${idx}`}
            type={revealDigits ? 'text' : 'password'}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            maxLength={PIN_LENGTH}
            disabled={disabled}
            value={digits[idx]}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            aria-label={`${label} digit ${idx + 1} of ${PIN_LENGTH}`}
            className={cn(
              'h-11 w-10 sm:w-11 p-0 text-center text-base font-bold tracking-widest rounded-xs',
              hasError && 'border-rose-500 focus-visible:ring-rose-500',
            )}
          />
        ))}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={disabled}
          onClick={() => setRevealDigits((prev) => !prev)}
          aria-label={revealDigits ? 'Hide PIN digits' : 'Show PIN digits'}
          className="h-9 w-9 shrink-0 text-muted-foreground"
        >
          {revealDigits ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>

      {showKeypad && (
        <div
          className="grid grid-cols-3 gap-2 max-w-[230px] mx-auto pt-1"
          aria-label="Numeric PIN keypad"
        >
          {KEYPAD_KEYS.map((key) => {
            if (key === 'CLEAR') {
              return (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || value.length === 0}
                  onClick={() => handleKeypadPress('CLEAR')}
                  className="h-9 text-[11px] font-semibold rounded-xs"
                >
                  Clear
                </Button>
              );
            }
            if (key === 'BACK') {
              return (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || value.length === 0}
                  onClick={() => handleKeypadPress('BACK')}
                  aria-label="Backspace PIN digit"
                  className="h-9 rounded-xs"
                >
                  <Delete className="h-4 w-4" />
                </Button>
              );
            }
            return (
              <Button
                key={key}
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => handleKeypadPress(key)}
                className="h-9 text-sm font-semibold rounded-xs"
              >
                {key}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
};
