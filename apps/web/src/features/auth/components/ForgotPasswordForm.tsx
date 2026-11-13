/**
 * @file ForgotPasswordForm.tsx
 * @description Standardized forgot password form component matching forgot-password-*.html.
 *
 * Implements:
 * - Card container with enterprise design tokens (rounded-xs, shadow-xs)
 * - Forgot Password headline and instruction
 * - Email address input with leading Mail icon
 * - Primary submit button "Reset Password"
 * - Dynamic Return to Login navigation link
 *
 * @module features/auth/components/ForgotPasswordForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface ForgotPasswordFormProps {
  /** Target route path for user login navigation */
  loginPath: string;
  /** Next route to transition to upon submitting reset request, defaults to /email-verification-cover */
  nextPath?: string;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  loginPath,
  nextPath = "/email-verification-cover",
}) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate({ to: nextPath });
    }, 400);
  };

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
      <CardContent className="p-0">
        <div className="text-center mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            Forgot Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No worries, we&apos;ll send you reset instructions
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="forgot-email"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Email Address
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <Input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email Address"
                className="h-10 text-xs pl-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
          >
            {isLoading ? "Sending Instructions..." : "Reset Password"}
          </Button>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Return to{" "}
              <Link
                to={loginPath}
                className="text-primary hover:underline font-semibold ml-1 transition-colors"
              >
                Login
              </Link>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
