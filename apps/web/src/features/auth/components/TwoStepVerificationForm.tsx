/**
 * @file TwoStepVerificationForm.tsx
 * @description Standardized 2-step verification OTP form component matching two-step-verification-*.html.
 *
 * Implements:
 * - Card container with enterprise tokens (rounded-xs, shadow-xs)
 * - 4-box individual OTP digit inputs with auto-focus and keyboard traversal
 * - Resend code trigger and countdown timer
 * - Primary submission button
 *
 * @module features/auth/components/TwoStepVerificationForm
 */

import React, { useState, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export interface TwoStepVerificationFormProps {
  /** Target route upon completing OTP verification, defaults to "/" */
  nextPath?: string;
  /** Masked email target for disclosure display */
  emailTarget?: string;
}

export const TwoStepVerificationForm: React.FC<TwoStepVerificationFormProps> = ({
  nextPath = "/",
  emailTarget = "******doe@example.com",
}) => {
  const navigate = useNavigate();
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  /**
   * Handles digit typing and automatic focus advance
   */
  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const char = value.slice(-1);
    const updated = [...digits];
    updated[index] = char;
    setDigits(updated);

    if (char && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  /**
   * Handles Backspace key for seamless previous digit refocus
   */
  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: nextPath });
  };

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
      <CardContent className="p-0">
        <div className="text-center mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            2 Step Verification
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Please enter the OTP received to confirm your account ownership. A
            code has been sent to{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {emailTarget}
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 4 Digit OTP Inputs */}
          <div className="flex items-center justify-center gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-12 text-center text-xl font-bold rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
            ))}
          </div>

          {/* Resend and Timer */}
          <div className="flex items-center justify-center gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Didn&apos;t receive code?
            </span>
            <button
              type="button"
              onClick={() => setSecondsLeft(45)}
              className="text-primary hover:underline font-medium focus:outline-none"
            >
              Resend Code
            </button>
            <span className="text-rose-500 font-medium">
              00:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
            </span>
          </div>

          {/* Submit CTA */}
          <Button
            type="submit"
            className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
          >
            Submit
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
