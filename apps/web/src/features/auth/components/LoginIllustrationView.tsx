/**
 * @file LoginIllustrationView.tsx
 * @description Authentication login illustration view matching login-illustration.html.
 *
 * Implements:
 * - Two-column split layout with central medical vector illustration (log-illustration-img-01.png) on left
 * - Interactive authentication form on right with brand logo and dark mode support
 * - Reusable LoginForm with routes mapped to /forgot-password-illustration & /register-illustration
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/auth/components/LoginIllustrationView
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { LoginForm } from "./LoginForm";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import illustrationImg from "@/assets/img/icons/log-illustration-img-01.png";

export const LoginIllustrationView: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-slate-900 overflow-hidden">
      {/* Left Column: Medical Illustration on soft background */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-10 xl:p-16 bg-slate-50/70 dark:bg-slate-950/50 border-r border-slate-200 dark:border-slate-800">
        <div className="max-w-md xl:max-w-lg w-full flex items-center justify-center">
          <img
            src={illustrationImg}
            alt="Preclinic Healthcare Login Illustration"
            className="w-full h-auto object-contain max-h-[560px] drop-shadow-sm select-none"
          />
        </div>
      </div>

      {/* Right Column: Authentication Form */}
      <div className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 overflow-y-auto bg-white dark:bg-slate-900">
        <div className="my-auto max-w-md w-full mx-auto py-6">
          {/* Brand Logo */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Preclinic Logo"
                className="h-9 dark:hidden mx-auto"
              />
              <img
                src={logoWhite}
                alt="Preclinic Logo"
                className="h-9 hidden dark:block mx-auto"
              />
            </Link>
          </div>

          {/* Core Interactive Login Form */}
          <LoginForm
            forgotPasswordPath="/forgot-password-illustration"
            registerPath="/register-illustration"
          />
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 py-2">
          Copyright &copy; 2026 -{" "}
          <Link to="/" className="text-primary hover:underline font-medium">
            Preclinic
          </Link>
          .
        </div>
      </div>
    </div>
  );
};
