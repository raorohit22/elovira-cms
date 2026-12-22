/**
 * @file LoginForm.tsx
 * @description Standardized authentication login form component built with shadcn UI components.
 *
 * Implements:
 * - Card container with enterprise design tokens (rounded-xs, shadow-xs)
 * - Sign In title and helpful instructions
 * - Email input with leading mail icon
 * - Password input with leading lock icon and visibility toggle (eye/eye-off)
 * - Remember me checkbox with Radix UI Checkbox + Label
 * - Dynamic Forgot Password navigation link
 * - Full-width primary submit button with loading/hover states
 * - Standardized "OR" divider
 * - Social SSO buttons (Facebook, Google, Apple) with brand SVG icons
 * - Dynamic Registration link
 *
 * @module features/auth/components/LoginForm
 */

import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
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
import { isRouteAuthorized, resolveDefaultLandingRoute } from "@/config/route-permissions";
import { DemoRoleQuickSelect } from "./DemoRoleQuickSelect";
// import facebookIcon from "@/assets/img/icons/facebook-logo.svg";
// import googleIcon from "@/assets/img/icons/google-logo.svg";
// import appleIcon from "@/assets/img/icons/apple-logo.svg";

export interface LoginFormProps {
  /** Target route path for forgot password recovery */
  forgotPasswordPath: string;
  /** Target route path for user registration */
  registerPath: string;
  /** Target destination upon successful authentication, defaults to "/" */
  redirectTo?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  forgotPasswordPath,
  redirectTo,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, error: authError, errorCode, clearError } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handles login form submission — calls the real IAM API via auth store and resolves authorized landing route.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    clearError();
    setIsLoading(true);
    try {
      const signedInUser = await login({ email, password });
      const rawRedirect = redirectTo || searchParams.get("redirect") || "";
      const isSafeRelative = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//");
      const canAccessRedirect = isSafeRelative && isRouteAuthorized(rawRedirect, signedInUser);
      navigate(canAccessRedirect ? rawRedirect : resolveDefaultLandingRoute(signedInUser), {
        replace: true,
      });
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
            Sign In
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Please enter below details to access the dashboard
          </p>
        </div>

        {/* Quick Role Credential Auto-Fill Selector */}
        <DemoRoleQuickSelect
          selectedEmail={email}
          onSelect={(presetEmail, presetPassword) => {
            clearError();
            setEmail(presetEmail);
            setPassword(presetPassword);
          }}
        />

        {/* Authentication Error Banner */}
        {authError && (
          <Alert
            variant="destructive"
            className="mb-4 py-2.5 px-3 rounded-xs bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          >
            <AlertDescription className="text-xs text-red-600 dark:text-red-400">
              {errorCode === "IP_BLOCKED" || errorCode === "ALLOWLIST_REQUIRED" ? (
                <span className="block font-semibold mb-0.5">Network Access Restricted</span>
              ) : errorCode === "ACCOUNT_SUSPENDED" ? (
                <span className="block font-semibold mb-0.5">Account Suspended</span>
              ) : null}
              {authError}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {/* Password Input with Visibility Toggle */}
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

          {/* Remember Me & Forgot Password Row */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember_me"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(!!checked)}
                className="rounded-xs border-slate-300 dark:border-slate-700"
              />
              <Label
                htmlFor="remember_me"
                className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer font-normal"
              >
                Remember Me
              </Label>
            </div>
            <Link
              to={forgotPasswordPath}
              className="text-xs text-rose-500 hover:text-rose-600 hover:underline font-medium transition-colors"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Submit Login Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
          >
            {isLoading ? "Signing in..." : "Login"}
          </Button>

          {/* "OR" Divider */}
          {/* <div className="relative my-4 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="absolute bg-white dark:bg-slate-900 px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              OR
            </span>
          </div> */}

          {/* Social Sign-in Buttons */}
          {/* <div className="flex items-center justify-between gap-3 pt-1">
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
          </div> */}

          {/* Register Prompt */}
          {/* <div className="text-center pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Don’t have an account yet?{" "}
              <Link
                to={registerPath}
                className="text-primary hover:underline font-semibold ml-1 transition-colors"
              >
                Register
              </Link>
            </p>
          </div> */}
        </form>
      </CardContent>
    </Card>
  );
};
