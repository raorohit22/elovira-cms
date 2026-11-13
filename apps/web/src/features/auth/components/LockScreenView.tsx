/**
 * @file LockScreenView.tsx
 * @description Authentication lock screen view matching lock-screen.html.
 *
 * Implements:
 * - Centered basic layout with corner decorative backdrop elements
 * - User avatar (user-01.jpg) and full name indicator ("John Carter")
 * - Password input with Lock icon and visibility toggle
 * - Submit action button restoring active session
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/auth/components/LockScreenView
 */

import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthBasicLayout } from "./AuthLayouts";
import user01 from "@/assets/img/users/user-01.jpg";

export const LockScreenView: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate({ to: "/" });
    }, 400);
  };

  return (
    <AuthBasicLayout>
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xs shadow-xs p-4 sm:p-6 gap-0">
        <CardContent className="p-0">
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
              Welcome Back!
            </h2>
            {/* User Profile Avatar */}
            <div className="flex flex-col items-center justify-center gap-2 mb-2">
              <img
                src={user01}
                alt="John Carter"
                className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shadow-xs"
              />
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                John Carter
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <Label
                htmlFor="lock-password"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Password
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <Input
                  id="lock-password"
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

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-sm shadow-xs transition-colors"
            >
              {isLoading ? "Unlocking..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthBasicLayout>
  );
};
