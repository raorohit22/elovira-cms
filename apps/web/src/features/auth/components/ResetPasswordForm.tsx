/**
 * @file ResetPasswordForm.tsx
 * @description Standardized reset password form component matching reset-password-*.html.
 *
 * Implements:
 * - Card container with enterprise design tokens (rounded-xs, shadow-xs)
 * - Reset Password title and instruction
 * - Password and Confirm Password inputs with Lock icon and visibility toggles
 * - Submit button transitioning to login on completion
 * - Return to Login link
 *
 * @module features/auth/components/ResetPasswordForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface ResetPasswordFormProps {
  /** Target route path for user login navigation */
  loginPath: string;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  loginPath,
}) => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!password || !confirmPassword) {
      setErrorMessage("Please enter both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate({ to: loginPath });
    }, 400);
  };

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
      <CardContent className="p-0">
        <div className="text-center mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            Reset Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your new password must be different from previous used passwords.
          </p>
        </div>

        {errorMessage && (
          <div className="p-2.5 mb-4 text-xs rounded-xs bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900 shadow-xs">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="new-password"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="****************"
                className="h-10 text-xs pl-9 pr-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="confirm-new-password"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Confirm Password
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                id="confirm-new-password"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="****************"
                className="h-10 text-xs pl-9 pr-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
          >
            {isLoading ? "Updating Password..." : "Submit"}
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
