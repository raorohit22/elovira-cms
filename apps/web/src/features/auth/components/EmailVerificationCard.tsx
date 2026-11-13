/**
 * @file EmailVerificationCard.tsx
 * @description Standardized email verification card component matching email-verification-*.html.
 *
 * Implements:
 * - Card container with enterprise tokens (rounded-xs, shadow-xs)
 * - Large emerald success check icon
 * - "Email Sent!" headline and explanation copy
 * - "Reset Password" primary CTA button
 * - Return to Login link
 *
 * @module features/auth/components/EmailVerificationCard
 */

import React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export interface EmailVerificationCardProps {
  /** Target route path for resetting password */
  resetPath: string;
  /** Target route path for login navigation */
  loginPath: string;
}

export const EmailVerificationCard: React.FC<EmailVerificationCardProps> = ({
  resetPath,
  loginPath,
}) => {
  const navigate = useNavigate();

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
      <CardContent className="p-0 text-center">
        {/* Success Icon */}
        <div className="mb-4 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
        </div>

        {/* Title & Copy */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            Email Sent!
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Check your email &amp; change your password.
          </p>
        </div>

        {/* Action Button */}
        <Button
          type="button"
          onClick={() => navigate({ to: resetPath })}
          className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors mb-4"
        >
          Reset Password
        </Button>

        {/* Return to Login */}
        <div className="text-center">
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
      </CardContent>
    </Card>
  );
};
