/**
 * @file RegisterForm.tsx
 * @description Standardized registration form component built with shadcn UI components.
 *
 * Implements:
 * - Card container with enterprise design tokens (rounded-xs, shadow-xs)
 * - Register title and prompt
 * - Full Name input with leading User icon
 * - Email input with leading Mail icon
 * - Password input with leading Lock icon and visibility toggle
 * - Confirm Password input with leading Lock icon and independent visibility toggle
 * - Terms of Service & Privacy Policy acceptance checkbox
 * - Primary full-width registration button with loading/hover states
 * - Standardized "OR" divider
 * - Social SSO buttons (Facebook, Google, Apple) with brand SVG icons
 * - Dynamic Login navigation link
 *
 * @module features/auth/components/RegisterForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Card,
  CardContent,
  Input,
  Label,
  Button,
  Checkbox,
} from "@elovira/ui";
import { useAuthStore } from "@/store/auth";
import facebookIcon from "@/assets/img/icons/facebook-logo.svg";
import googleIcon from "@/assets/img/icons/google-logo.svg";
import appleIcon from "@/assets/img/icons/apple-logo.svg";

export interface RegisterFormProps {
  /** Target route path for existing user sign-in */
  loginPath: string;
  /** Target destination upon successful account registration, defaults to "/" */
  redirectTo?: string;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  loginPath,
  redirectTo = "/",
}) => {
  const navigate = useNavigate();
  const { register, error: authError, clearError } = useAuthStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /**
   * Handles registration form validation and submission via real IAM API
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    clearError();

    if (!fullName || !email || !password || !confirmPassword) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!termsAgreed) {
      setErrorMessage("You must accept the Terms of Service & Privacy Policy.");
      return;
    }

    setIsLoading(true);
    try {
      await register({ email, password, fullName, tenantId: "system" });
      navigate(redirectTo);
    } catch {
      // Error is captured in authError via the store
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
      <CardContent className="p-0">
        {/* Form Title & Instructions */}
        <div className="text-center mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            Register
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Please enter your details to create account
          </p>
        </div>

        {/* Optional Error Alert */}
        {(errorMessage || authError) && (
          <Alert
            variant="destructive"
            className="mb-4 py-2.5 px-3 rounded-xs bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 shadow-xs"
          >
            <AlertDescription className="text-xs text-rose-700 dark:text-rose-400">
              {errorMessage || authError}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name Input */}
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="fullName"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Full Name
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <User className="w-4 h-4" />
              </span>
              <Input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter Name"
                className="h-10 text-xs pl-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          </div>

          {/* Email Address Input */}
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="email"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Email Address
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email Address"
                className="h-10 text-xs pl-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="password"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="****************"
                className="h-10 text-xs pl-9 pr-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="space-y-1.5 text-left">
            <Label
              htmlFor="confirmPassword"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Confirm Password
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="****************"
                className="h-10 text-xs pl-9 pr-9 rounded-xs border-slate-200 dark:border-slate-800 bg-transparent shadow-xs focus-visible:ring-1 focus-visible:ring-primary"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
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
              </Button>
            </div>
          </div>

          {/* Terms and Privacy Checkbox */}
          <div className="flex items-start space-x-2 pt-1 text-left">
            <Checkbox
              id="terms_agree"
              checked={termsAgreed}
              onCheckedChange={(checked) => setTermsAgreed(!!checked)}
              className="rounded-xs mt-0.5 border-slate-300 dark:border-slate-700"
            />
            <Label
              htmlFor="terms_agree"
              className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer font-normal leading-relaxed"
            >
              I agree to the{" "}
              <Link
                to="/terms-and-conditions"
                className="text-primary underline hover:text-primary-hover font-medium"
              >
                Terms of Service
              </Link>{" "}
              &{" "}
              <Link
                to="/privacy-policy"
                className="text-primary underline hover:text-primary-hover font-medium"
              >
                Privacy Policy
              </Link>
            </Label>
          </div>

          {/* Submit Register Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
          >
            {isLoading ? "Creating Account..." : "Register"}
          </Button>

          {/* "OR" Divider */}
          <div className="relative my-3 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="absolute bg-white dark:bg-slate-900 px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              OR
            </span>
          </div>

          {/* Social Sign-in Buttons */}
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-9 p-0 rounded-sm border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs"
              title="Sign in with Facebook"
            >
              <img src={facebookIcon} alt="Facebook" className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-9 p-0 rounded-sm border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs"
              title="Sign in with Google"
            >
              <img src={googleIcon} alt="Google" className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-9 p-0 rounded-sm border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs"
              title="Sign in with Apple"
            >
              <img src={appleIcon} alt="Apple" className="w-4 h-4" />
            </Button>
          </div>

          {/* Existing Account Prompt */}
          <div className="text-center pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Already have an account yet?{" "}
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
